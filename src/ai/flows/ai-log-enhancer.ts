'use server';
/**
 * @fileOverview AI Log Enhancer Agent.
 * Transforms raw, informal work notes into high-impact professional statements.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { executeAiTask } from '@/services/ai-gateway';

const LogEnhancerInputSchema = z.object({
  rawLog: z.string().describe("The raw work description provided by the user."),
  impact: z.string().optional().describe("Measurable impact or result."),
  workType: z.string().optional().describe("Category of work (e.g., Feature, Strategy)."),
});
export type LogEnhancerInput = z.infer<typeof LogEnhancerInputSchema>;

const LogEnhancerOutputSchema = z.object({
  enhancedLog: z.string().describe("The professional, high-impact version of the log."),
});
export type LogEnhancerOutput = z.infer<typeof LogEnhancerOutputSchema>;

/**
 * Enhances a work log using the AI Gateway.
 */
export async function enhanceLog(input: LogEnhancerInput): Promise<LogEnhancerOutput> {
  return executeAiTask(
    'log_enhancement',
    async (modelId) => {
      const { output, response } = await ai.generate({
        model: `googleai/${modelId}`,
        prompt: `You are a Senior Executive Career Coach and Technical Narrator.
        
TASK:
Transform the following raw work log entry into a single high-impact, professional statement suitable for a senior-level portfolio or CV.

RAW LOG:
"${input.rawLog}"

${input.impact ? `CONTEXT (IMPACT): ${input.impact}` : ''}
${input.workType ? `CONTEXT (WORK TYPE): ${input.workType}` : ''}

RULES:
1. Use strong action verbs (e.g., "Architected", "Spearheaded", "Resolved").
2. Focus on the strategic value, not just the task.
3. If impact is provided, weave it naturally into the sentence.
4. Keep it to one concise, powerful sentence.
5. Do not use corporate fluff; stay technical and precise.

OUTPUT:
Return a single string representing the enhanced log.`,
        output: { schema: LogEnhancerOutputSchema },
      });
      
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
