/**
 * Centralized AI Model Configuration
 * Updated to gemini-2.5-flash to ensure compatibility with Tier 1 quota and March 2026 API standards.
 * Increased MAX_AI_DURATION to 120 to prevent Gateway Timeouts during complex tailoring tasks.
 */
export const AI_MODEL = "gemini-2.5-flash";
export const MAX_AI_DURATION = 120;
