'use server';

import { ai } from '@/ai/genkit';
import { atsScorePrompt } from '@/ai/prompts/ats-score.prompt';
import { executeAiTask } from '@/services/ai-gateway';

export async function scoreAts(input: any) {
  return executeAiTask(
    'ats_score',
    async (modelId) => {
      const { output, response } = await atsScorePrompt(input, { model: `googleai/${modelId}` });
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
      inputForCache: input
    }
  );
}
