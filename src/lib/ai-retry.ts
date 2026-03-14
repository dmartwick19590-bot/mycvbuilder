/**
 * @fileOverview Hardened AI Retry & Backoff Utility.
 * Optimized to prevent quota exhaustion by introducing significant delays.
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

      if (i === retries - 1) {
        if (isRateLimit) throw new Error("AI is busy. Retrying in a few seconds…");
        throw error;
      }

      // Add delay before retry as per instructions (5000ms)
      const waitTime = 5000;
      console.warn(`[AI RETRY] ${isRateLimit ? 'Rate limit' : 'Error'} detected. Waiting ${waitTime}ms before attempt ${i + 2}/${retries}...`);
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
  }
  throw new Error("AI Retry Exhausted");
}
