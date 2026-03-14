'use server';

import { ai } from '@/ai/genkit';
import { atsScorePrompt, AtsScoreInputSchema } from '@/ai/prompts/ats-score.prompt';
import { retryAI } from '@/lib/ai-retry';

export async function scoreAts(input: any) {
  const { output } = await retryAI(() => atsScorePrompt(input));
  return output!;
}
