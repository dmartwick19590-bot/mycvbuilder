'use server';

import { ai } from '@/ai/genkit';
import { cvOptimizerPrompt } from '@/ai/prompts/cv-optimizer.prompt';
import { executeAiTask } from '@/services/ai-gateway';

export async function optimizeCv(input: any) {
  return executeAiTask(
    'cv_optimization',
    async (modelId) => {
      const { output, response } = await cvOptimizerPrompt(input, { model: `googleai/${modelId}` });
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
      inputForCache: input
    }
  );
}
