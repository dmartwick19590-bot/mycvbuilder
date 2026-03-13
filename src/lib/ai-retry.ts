/**
 * @fileOverview A utility for retrying AI operations to handle transient failures or rate limits.
 */

export async function retryAI<T>(fn: () => Promise<T>, retries: number = 3): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      // If we've reached the last retry, propagate the error
      if (i === retries - 1) {
        throw error;
      }

      // Wait 2 seconds before retrying
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
  // This line should technically never be reached due to the throw above
  throw new Error("AI Retry failed unexpectedly");
}
