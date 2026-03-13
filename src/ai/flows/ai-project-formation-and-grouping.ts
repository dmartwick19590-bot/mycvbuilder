'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

/**
 * @fileOverview This file defines the Genkit flow for AI Project Formation & Grouping.
 *
 * - aiProjectFormationAndGrouping - A function that analyzes daily work logs and suggests groupings into projects with titles.
 * - AiProjectFormationAndGroupingInput - The input type for the aiProjectFormationAndGrouping function.
 * - AiProjectFormationAndGroupingOutput - The return type for the aiProjectFormationAndGrouping function.
 */

const AiProjectFormationAndGroupingInputSchema = z.object({
  workLogs: z.array(z.string()).describe('An array of daily work log entries.'),
});
export type AiProjectFormationAndGroupingInput = z.infer<
  typeof AiProjectFormationAndGroupingInputSchema
>;

const AiProjectFormationAndGroupingOutputSchema = z.object({
  suggestedProjects: z
    .array(
      z.object({
        title: z.string().describe('A suggested title for the project.'),
        logEntries: z
          .array(z.string())
          .describe(
            'The original work log entries that are grouped under this project.'
          ),
      })
    )
    .describe(
      'A list of suggested projects, each with a title and grouped work log entries.'
    ),
});
export type AiProjectFormationAndGroupingOutput = z.infer<
  typeof AiProjectFormationAndGroupingOutputSchema
>;

export async function aiProjectFormationAndGrouping(
  input: AiProjectFormationAndGroupingInput
): Promise<AiProjectFormationAndGroupingOutput> {
  return aiProjectFormationAndGroupingFlow(input);
}

const aiProjectFormationAndGroupingPrompt = ai.definePrompt({
  name: 'aiProjectFormationAndGroupingPrompt',
  input: { schema: AiProjectFormationAndGroupingInputSchema },
  output: { schema: AiProjectFormationAndGroupingOutputSchema },
  prompt: `You are an AI assistant specialized in organizing work logs. Your task is to analyze a list of individual daily work log entries and group them into logical, cohesive projects.
For each identified project, you must provide a clear and descriptive project title.
The 'logEntries' field for each project must contain the *exact original text* of the work log entries that belong to that project, without any modifications or rephrasing.
Ensure every provided work log entry is assigned to exactly one project.

Here are the daily work log entries:
{{#each workLogs}}
- {{{this}}}
{{/each}}

Please output the result as a JSON object matching the following schema:
{{{OutputSchema}}}`,
});

const aiProjectFormationAndGroupingFlow = ai.defineFlow(
  {
    name: 'aiProjectFormationAndGroupingFlow',
    inputSchema: AiProjectFormationAndGroupingInputSchema,
    outputSchema: AiProjectFormationAndGroupingOutputSchema,
  },
  async (input) => {
    const { output } = await aiProjectFormationAndGroupingPrompt(input);
    return output!;
  }
);
