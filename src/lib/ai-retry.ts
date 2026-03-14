/**
 * @fileOverview Hardened AI Retry & Backoff Utility.
 * Explicitly waits for Gemini quota reset windows (45s) on 429 errors.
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

      if (i === retries - 1) {
        if (isRateLimit) throw new Error("AI is busy. Retrying in a few seconds…");
        throw error;
      }

      if (isRateLimit) {
        // Standard Gemini reset window is ~45s.
        const waitTime = 45000; 
        console.warn(`[AI RETRY] Rate limit (429) detected. Waiting 45s for reset... (Attempt ${i + 1}/${retries})`);
        await new Promise((resolve) => setTimeout(resolve, waitTime));
        continue;
      }

      // Transient errors wait 3s
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
  throw new Error("AI Retry Exhausted");
}
