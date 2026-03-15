'use server';
/**
 * @fileOverview An AI agent for analyzing job descriptions and extracting ATS keywords.
 * Updated to use the AI Gateway for persistent database caching.
 */

import { ai } from '@/ai/genkit';
import { jobAnalysisPrompt } from '@/ai/prompts/job-analysis.prompt';
import { executeAiTask } from '@/services/ai-gateway';

/**
 * Analyzes a job description using the AI Gateway.
 * Results are cached in the database based on the trimmed job description content.
 */
export async function analyzeJob(jobDescription: string) {
  if (!jobDescription) return null;

  const cleanDescription = jobDescription.trim().substring(0, 3000);

  return executeAiTask(
    'job_analysis',
    async (modelId) => {
      // Explicitly pass the modelId from the hierarchy to the prompt call
      const { output, response } = await jobAnalysisPrompt({ jobDescription: cleanDescription }, { model: `googleai/${modelId}` });
      return {
        output: output!,
        usage: {
          promptTokens: response?.usage?.promptTokens || 0,
          completionTokens: response?.usage?.completionTokens || 0
        }
      };
    },
    { 
      useCache: true,
      inputForCache: { description: cleanDescription }
    }
  );
}
