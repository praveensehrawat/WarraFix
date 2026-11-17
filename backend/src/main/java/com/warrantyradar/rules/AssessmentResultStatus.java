package com.warrantyradar.rules;

/**
 * The 5 strict WarrantyRadar Result States.
 * System NEVER says "approved" or "safe".
 */
public enum AssessmentResultStatus {
    SUPPORTED_BY_EVIDENCE,
    POTENTIAL_COVERAGE,
    NOT_SUPPORTED_BY_KNOWN_RULE,
    UNABLE_TO_DETERMINE,
    SOURCE_REVIEW_REQUIRED
}
