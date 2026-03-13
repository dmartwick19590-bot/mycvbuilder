'use server';

import { ai } from '@/ai/genkit';
import { jobAnalysisPrompt, JobAnalysisOutputSchema } from '@/ai/prompts/job-analysis.prompt';
import { z } from 'genkit';

export async function analyzeJob(jobDescription: string) {
  const { output } = await jobAnalysisPrompt({ jobDescription });
  return output!;
}
