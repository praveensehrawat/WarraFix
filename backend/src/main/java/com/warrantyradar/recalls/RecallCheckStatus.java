package com.warrantyradar.recalls;

/**
 * Strict recall check outcomes.
 * System NEVER says "safe" or "no recall exists".
 */
public enum RecallCheckStatus {
    EXACT_IDENTIFIER_MATCH,
    MODEL_FAMILY_CANDIDATE,
    DESCRIPTION_ONLY_CANDIDATE,
    NO_MATCH_IN_CHECKED_SOURCES,
    INSUFFICIENT_IDENTIFIER
}
