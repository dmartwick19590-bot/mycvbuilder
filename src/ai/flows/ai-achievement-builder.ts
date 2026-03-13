'use server';
/**
 * @fileOverview An AI agent for transforming raw work descriptions into professional achievement statements.
 *
 * - buildAchievements - A function that handles the achievement statement generation process.
 * - AchievementBuilderInput - The input type for the buildAchievements function.
 * - AchievementBuilderOutput - The return type for the buildAchievements function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AchievementBuilderInputSchema = z.object({
  rawWorkDescription: z
    .string()
    .describe("A raw, free-form description of the work, project, or task completed."),
  existingBulletPoints: z
    .array(z.string())
    .optional()
    .describe("Optional existing simple bullet points to refine and make more impactful."),
});
export type AchievementBuilderInput = z.infer<typeof AchievementBuilderInputSchema>;

const AchievementBuilderOutputSchema = z.object({
  achievementStatements: z
    .array(z.string())
    .describe("An array of professional, impactful achievement statements, rewritten from the input description and bullet points."),
});
export type AchievementBuilderOutput = z.infer<typeof AchievementBuilderOutputSchema>;

export async function buildAchievements(input: AchievementBuilderInput): Promise<AchievementBuilderOutput> {
  return achievementBuilderFlow(input);
}

const prompt = ai.definePrompt({
  name: 'achievementBuilderPrompt',
  input: { schema: AchievementBuilderInputSchema },
  output: { schema: AchievementBuilderOutputSchema },
  prompt: `You are an expert resume and portfolio writer. Your task is to transform raw work descriptions and simple bullet points into compelling, impact-focused, and professional achievement statements. Focus on quantifiable results where possible, use strong action verbs, and highlight the user's accomplishments effectively.

Here is the raw work description:
{{{rawWorkDescription}}}

{{#if existingBulletPoints}}
Here are some existing simple bullet points to refine:
{{#each existingBulletPoints}}
- {{{this}}}
{{/each}}
{{/if}}

Please generate a list of achievement statements based on the provided information. Ensure each statement is a single, concise bullet point suitable for a professional CV or portfolio.`,
});

const achievementBuilderFlow = ai.defineFlow(
  {
    name: 'achievementBuilderFlow',
    inputSchema: AchievementBuilderInputSchema,
    outputSchema: AchievementBuilderOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
