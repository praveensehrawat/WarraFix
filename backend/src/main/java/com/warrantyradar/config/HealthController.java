package com.warrantyradar.config;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class HealthController {

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
            "status", "UP",
            "service", "warrantyradar-backend",
            "version", "1.0.0",
            "systemTime", Instant.now().toString(),
            "engine", "Easy Rules 4.1.0 (Deterministic)"
        );
    }
}
