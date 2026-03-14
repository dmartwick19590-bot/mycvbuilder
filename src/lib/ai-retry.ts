/**
 * @fileOverview Hardened AI Retry & Backoff Utility with Exponential Backoff.
 * Optimized to handle Gemini quota resets and transient availability issues.
 */

export async function retryAI<T>(fn: () => Promise<T>, retries: number = 3): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      const errorMessage = error.message || String(error);
      const isRateLimit = 
        errorMessage.includes('429') || 
        errorMessage.includes('RESOURCE_EXHAUSTED') ||
        error.status === 429 ||
        error.code === 429;
      
      const isUnavailable = 
        errorMessage.includes('503') || 
        errorMessage.includes('UNAVAILABLE') ||
        error.status === 503;

      // If this was our last attempt, throw a friendly error for the UI
      if (i === retries - 1) {
        if (isRateLimit || isUnavailable) {
          throw new Error("AI is busy. Retrying in a few seconds…");
        }
        throw error;
      }

      /**
       * Exponential Backoff Strategy:
       * Base delay: 2 seconds
       * Multiplier: 2^attempt
       * Rate Limit (429) Special Handling: 45 seconds (Aligns with Gemini free-tier window)
       */
      let waitTime = Math.pow(2, i) * 2000; // 2s, 4s, 8s...
      
      if (isRateLimit) {
        // Gemini free tier resets often require a substantial wait
        waitTime = Math.max(waitTime, 45000); 
      }
      
      console.warn(
        `[AI RETRY] ${isRateLimit ? 'Quota Exhausted' : 'Server Busy'} detected (Attempt ${i + 1}/${retries}). ` +
        `Waiting ${waitTime}ms before next attempt...`
      );
      
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
  }
  throw new Error("AI is busy. Retrying in a few seconds…");
}
