/**
 * @fileOverview Hardened AI Retry & Backoff Utility with Exponential Backoff.
 * Optimized to handle Gemini quota resets and transient availability issues.
 * Aligned with Next.js 15 background worker patterns.
 */

import { MAX_AI_DURATION } from "@/ai/config";

/**
 * Executes an AI function with automatic retries and exponential backoff.
 * @param fn The asynchronous AI task to execute.
 * @param retries Maximum number of attempts (default: 5).
 */
export async function retryAI<T>(fn: () => Promise<T>, retries: number = 5): Promise<T> {
  let delay = 1000;

  for (let i = 0; i < retries; i++) {
    const controller = new AbortController();
    // Use MAX_AI_DURATION from config (defaulting to seconds, converting to ms)
    const timeoutValue = (MAX_AI_DURATION || 60) * 1000;
    const timeoutId = setTimeout(() => controller.abort(), timeoutValue);

    try {
      // Implement timeout protection using Promise.race and AbortController
      const result = await Promise.race([
        fn(),
        new Promise<T>((_, reject) => {
          controller.signal.onabort = () => {
            reject(new Error(`AI is busy. Retrying in a few seconds… (Timeout after ${MAX_AI_DURATION}s)`));
          };
        })
      ]);
      
      clearTimeout(timeoutId);
      return result;
    } catch (error: any) {
      clearTimeout(timeoutId);
      
      // If this was our last attempt, throw the final error to the caller (Worker/Gateway)
      if (i === retries - 1) {
        console.error(`[AI FATAL] All ${retries} retry attempts failed:`, error.message);
        throw error;
      }

      // Log the retry attempt for forensic visibility
      console.log(`[RETRY ${i + 1}/${retries}] AI busy or timed out. Retrying in ${delay / 1000}s...`);
      
      // Wait for the specified delay before the next attempt
      await new Promise((resolve) => setTimeout(resolve, delay));

      // Exponential backoff: double the delay each time
      delay *= 2; 
    }
  }
  
  throw new Error("AI pipeline exhausted all retry attempts.");
}
