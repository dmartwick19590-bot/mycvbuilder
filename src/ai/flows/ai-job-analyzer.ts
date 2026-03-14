'use server';

import { ai } from '@/ai/genkit';
import { jobAnalysisPrompt, JobAnalysisOutputSchema } from '@/ai/prompts/job-analysis.prompt';
import { z } from 'genkit';
import { retryAI } from '@/lib/ai-retry';

/**
 * Simple in-memory cache to store job analysis results.
 * Keys are derived from the first 2000 characters of the job description.
 */
const jobAnalysisCache: Record<string, z.infer<typeof JobAnalysisOutputSchema>> = {};

export async function analyzeJob(jobDescription: string) {
  if (!jobDescription) return null;

  // Use a trimmed, length-limited version of the JD as the cache key
  const cacheKey = jobDescription.trim().slice(0, 2000);

  if (jobAnalysisCache[cacheKey]) {
    return jobAnalysisCache[cacheKey];
  }

  const { output } = await retryAI(() => jobAnalysisPrompt({ jobDescription }));
  
  if (output) {
    jobAnalysisCache[cacheKey] = output;
  }
  
  return output!;
}
