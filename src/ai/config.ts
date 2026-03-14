/**
 * Centralized AI Model Configuration
 * Avoids 404 errors by using verified production model identifiers for the v1beta API.
 */
export const AI_MODEL = "gemini-2.0-flash";
export const FALLBACK_MODELS = ["gemini-1.5-flash-latest", "gemini-1.5-pro"];
