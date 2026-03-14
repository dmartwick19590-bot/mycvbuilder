'use server';
/**
 * @fileOverview An AI agent for analyzing job descriptions and extracting ATS keywords.
 * Updated to use the AI Gateway for persistent database caching.
 */

import { ai } from '@/ai/genkit';
import { jobAnalysisPrompt, JobAnalysisOutputSchema } from '@/ai/prompts/job-analysis.prompt';
import { z } from 'genkit';
import { executeAiTask } from '@/services/ai-gateway';

/**
 * Analyzes a job description using the AI Gateway.
 * Results are cached in the database based on the trimmed job description content.
 */
export async function analyzeJob(jobDescription: string) {
  if (!jobDescription) return null;

  // Use a trimmed, clean version of the JD as the identifier for caching
  const cleanDescription = jobDescription.trim().substring(0, 3000);

  return executeAiTask(
    'job_analysis',
    async () => {
      const { output, response } = await jobAnalysisPrompt({ jobDescription: cleanDescription });
      return {
        output: output!,
        usage: {
          promptTokens: response.usage.promptTokens,
          completionTokens: response.usage.completionTokens
        }
      };
    },
    { 
      useCache: true,
      inputForCache: { description: cleanDescription }
    }
  );
}
