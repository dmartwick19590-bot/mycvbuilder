'use server';

import { ai } from '@/ai/genkit';
import { cvOptimizerPrompt, CvOptimizerInputSchema } from '@/ai/prompts/cv-optimizer.prompt';
import { retryAI } from '@/lib/ai-retry';

export async function optimizeCv(input: any) {
  const { output } = await retryAI(() => cvOptimizerPrompt(input));
  return output!;
}
