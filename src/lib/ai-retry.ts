/**
 * @fileOverview Hardened AI Retry & Backoff Utility.
 * Optimized to handle Gemini quota resets by implementing significant delays.
 */

export async function retryAI<T>(fn: () => Promise<T>, retries: number = 2): Promise<T> {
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

      // If this was our last attempt, throw a friendly error
      if (i === retries - 1) {
        if (isRateLimit) {
          throw new Error("AI is busy. Retrying in a few seconds…");
        }
        throw error;
      }

      /**
       * Delay Strategy:
       * - Rate Limit (429): 45 seconds (Aligns with Gemini free-tier reset window)
       * - Other Errors: 5 seconds
       */
      const waitTime = isRateLimit ? 45000 : 5000;
      
      console.warn(
        `[AI RETRY] ${isRateLimit ? 'Quota Exhausted' : 'Transient Error'} detected. ` +
        `Waiting ${waitTime}ms before attempt ${i + 2}/${retries + 1}...`
      );
      
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
  }
  throw new Error("AI is busy. Retrying in a few seconds…");
}
