'use server';
/**
 * @fileOverview AI Career Signal Extractor Agent.
 * Parses raw text into structured career intelligence fields.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { executeAiTask } from '@/services/ai-gateway';

const SignalExtractorInputSchema = z.object({
  rawLog: z.string().describe("The raw work description provided by the user."),
});
export type SignalExtractorInput = z.infer<typeof SignalExtractorInputSchema>;

const SignalExtractorOutputSchema = z.object({
  refinedActivity: z.string().describe("A professional cleanup of the raw activity."),
  impact: z.string().optional().describe("Synthesized impact statement based on context."),
  skills: z.array(z.string()).describe("List of technical or professional skills detected."),
  workType: z.enum(['Feature', 'Bug Fix', 'Optimization', 'Strategy', 'Content', 'Research', 'Community']).describe("Category classification."),
  effort: z.enum(['Quick Win', 'Standard task', 'Deep Work', 'Major Milestone']).describe("Estimated effort/depth."),
  projectName: z.string().optional().describe("Detected project name if mentioned."),
});
export type SignalExtractorOutput = z.infer<typeof SignalExtractorOutputSchema>;

/**
 * Extracts structured career signals from a raw log using the AI Gateway.
 */
export async function extractSignals(input: SignalExtractorInput): Promise<SignalExtractorOutput> {
  return executeAiTask(
    'signal_extraction',
    async (modelId) => {
      const { output, response } = await ai.generate({
        model: `googleai/${modelId}`,
        prompt: `You are a Senior Career Intelligence Analyst.
        
TASK:
Analyze the following raw work log and extract structured professional signals.

RAW LOG:
"${input.rawLog}"

INSTRUCTIONS:
1. REFINED ACTIVITY: Rewrite the raw note into a clear, professional summary.
2. IMPACT: If the user implies a result (e.g. "it works now", "faster"), synthesize a professional impact statement.
3. SKILLS: Identify 2-5 core skills or technologies used (e.g. React, API Design, SEO).
4. WORK TYPE: Classify into the most appropriate category.
5. EFFORT: Estimate based on the complexity described.
6. PROJECT: If a project name is mentioned, extract it.

OUTPUT:
Return a JSON object matching the requested schema.`,
        output: { schema: SignalExtractorOutputSchema },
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
