/**
 * @fileOverview A utility for retrying AI operations to handle transient failures or rate limits.
 * Enhanced to specifically handle 429 RESOURCE_EXHAUSTED errors with substantial backoff.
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
        error.status === 429;

      // If we've reached the last retry, propagate the error
      if (i === retries - 1) {
        if (isRateLimit) {
          throw new Error("AI is busy. Retrying in a few seconds…");
        }
        throw error;
      }

      if (isRateLimit) {
        // Gemini strictly requests ~45s reset window for free tier.
        // We use a significant pause to ensure the next attempt is successful.
        const waitTime = 45000; 
        console.warn(`[AI RETRY] Rate limit hit (429). Waiting ${waitTime}ms for quota reset... (Attempt ${i + 1}/${retries})`);
        await new Promise((resolve) => setTimeout(resolve, waitTime));
        continue;
      }

      // For other transient errors (500, timeouts), wait 3 seconds before retrying
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
  throw new Error("AI Retry failed unexpectedly");
}
