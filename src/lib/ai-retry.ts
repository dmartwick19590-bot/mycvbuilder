/**
 * @fileOverview A utility for retrying AI operations to handle transient failures or rate limits.
 * Enhanced to specifically handle 429 RESOURCE_EXHAUSTED errors.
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
        // Apply friendly message even on final failure throw if it's a rate limit
        if (isRateLimit) {
          throw new Error("AI is busy. Retrying in a few seconds…");
        }
        throw error;
      }

      if (isRateLimit) {
        // Wait longer for rate limits (e.g. 5s, 10s, 15s)
        const waitTime = 5000 * (i + 1);
        console.warn(`AI is busy. Retrying in ${waitTime}ms... (Attempt ${i + 1}/${retries})`);
        await new Promise((resolve) => setTimeout(resolve, waitTime));
        continue;
      }

      // For other transient errors, wait 2 seconds before retrying
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
  // This line should technically never be reached due to the throw above
  throw new Error("AI Retry failed unexpectedly");
}
