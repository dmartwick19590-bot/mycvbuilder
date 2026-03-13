'use server';

import { ai } from '@/ai/genkit';
import { cvOptimizerPrompt, CvOptimizerInputSchema } from '@/ai/prompts/cv-optimizer.prompt';

export async function optimizeCv(input: any) {
  const { output } = await cvOptimizerPrompt(input);
  return output!;
}
