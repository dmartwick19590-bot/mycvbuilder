'use server';
/**
 * @fileOverview Weekly Intelligence Synthesis AI agent.
 * Transforms a collection of daily logs into a high-level weekly career narrative.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { executeAiTask } from '@/services/ai-gateway';

const WeeklySummaryInputSchema = z.object({
  logs: z.array(z.string()).describe("A list of structured work log entries from the past week."),
});
export type WeeklySummaryInput = z.infer<typeof WeeklySummaryInputSchema>;

const WeeklySummaryOutputSchema = z.object({
  logsCount: z.number().describe("Total number of logs analyzed."),
  focus: z.array(z.string()).describe("2-3 primary focus areas identified (e.g. AI Systems)."),
  topSkill: z.string().describe("The most prominent technical or professional skill used."),
  keyAchievement: z.string().describe("A single high-impact achievement statement synthesizing the week's wins."),
});
export type WeeklySummaryOutput = z.infer<typeof WeeklySummaryOutputSchema>;

/**
 * Synthesizes a weekly career intelligence summary using the AI Gateway.
 */
export async function generateWeeklySummary(input: WeeklySummaryInput): Promise<WeeklySummaryOutput> {
  return executeAiTask(
    'weekly_summary',
    async (modelId) => {
      const { output, response } = await ai.generate({
        model: `googleai/${modelId}`,
        prompt: `You are a Senior Executive Talent Architect. 
Analyze the following professional work logs from the past 7 days and synthesize a high-level "Weekly Intelligence Summary."

LOGS ANALYZED:
${input.logs.map(l => `- ${l}`).join('\n')}

TASK:
1. FOCUS: Identify the 2-3 most important professional focus areas.
2. TOP SKILL: Determine which core technical or strategic skill was most emphasized.
3. KEY ACHIEVEMENT: Write a single, one-sentence executive victory that represents the week's highest impact. Use the X-Y-Z formula if possible.

RULES:
- Be concise and senior-level.
- Focus on outcomes and strategic value.
- Avoid repeating daily tasks; synthesize them into a week-level narrative.`,
        output: { schema: WeeklySummaryOutputSchema },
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
