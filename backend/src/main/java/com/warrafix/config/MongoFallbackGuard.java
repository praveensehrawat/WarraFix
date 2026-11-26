package com.warrafix.config;

import org.springframework.stereotype.Component;

import java.util.function.Supplier;

/**
 * Lightweight shared circuit-breaker for optional MongoDB persistence.
 * When MongoDB is offline in standalone/demo mode, trips for 20s after the first failure
 * so requests fall back to the deterministic in-memory store in <1ms instead of stacking
 * sequential 2000ms server-selection timeouts.
 */
@Component
public class MongoFallbackGuard {

    private static final long COOLDOWN_MS = 20_000L;
    private volatile long retryAtEpochMs = 0L;

    public boolean isAvailable() {
        return System.currentTimeMillis() >= retryAtEpochMs;
    }

    public void markOffline() {
        this.retryAtEpochMs = System.currentTimeMillis() + COOLDOWN_MS;
    }

    public void markOnline() {
        this.retryAtEpochMs = 0L;
    }

    public <T> T query(Supplier<T> dbCall, Supplier<T> fallback) {
        if (isAvailable()) {
            try {
                T result = dbCall.get();
                markOnline();
                return result;
            } catch (Exception ignored) {
                markOffline();
            }
        }
        return fallback.get();
    }
}
