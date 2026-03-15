/**
 * @fileOverview Hardened AI Retry & Backoff Utility with Exponential Backoff.
 * Optimized to handle Gemini quota resets and transient availability issues.
 */

export async function retryAI<T>(fn: () => Promise<T>, retries: number = 5): Promise<T> {
  let delay = 1000;

  for (let i = 0; i < retries; i++) {
    const controller = new AbortController();
    // INCREASED TIMEOUT: From 20s to 60s to accommodate heavy Gemini reasoning tasks
    const timeoutId = setTimeout(() => controller.abort(), 60000);

    try {
      // Implement timeout protection using Promise.race and AbortController as requested
      const result = await Promise.race([
        fn(),
        new Promise<T>((_, reject) => {
          controller.signal.onabort = () => {
            reject(new Error("AI is busy. Retrying in a few seconds… (Timeout)"));
          };
        })
      ]);
      
      clearTimeout(timeoutId);
      return result;
    } catch (error: any) {
      clearTimeout(timeoutId);
      
      // If this was our last attempt, throw the final error
      if (i === retries - 1) {
        throw error;
      }

      console.log(`AI busy. Retrying in ${delay / 1000}s`);
      await new Promise((resolve) => setTimeout(resolve, delay));

      delay *= 2; // Exponential backoff logic: double the delay each time
    }
  }
  throw new Error("AI is busy. Retrying in a few seconds…");
}
