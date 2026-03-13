'use server';

import { ai } from '@/ai/genkit';
import { atsScorePrompt, AtsScoreInputSchema } from '@/ai/prompts/ats-score.prompt';

export async function scoreAts(input: any) {
  const { output } = await atsScorePrompt(input);
  return output!;
}
