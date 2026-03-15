'use server';
/**
 * @fileOverview AI Career Coach Agent for interactive professional guidance.
 * Provides targeted advice based on user profile and career goals.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { executeAiTask } from '@/services/ai-gateway';

const CareerCoachInputSchema = z.object({
  message: z.string().describe("The user's question or career-related query."),
  professionalContext: z.string().optional().describe("Background data about the user's career."),
  targetCareer: z.string().optional().describe("The user's stated career goal."),
});
export type CareerCoachInput = z.infer<typeof CareerCoachInputSchema>;

const CareerCoachOutputSchema = z.object({
  response: z.string().describe("The coach's professional advice and guidance."),
  suggestedFollowUps: z.array(z.string()).describe("3 relevant follow-up questions."),
});
export type CareerCoachOutput = z.infer<typeof CareerCoachOutputSchema>;

/**
 * Executes a coaching session using the AI Gateway.
 */
export async function askCareerCoach(input: CareerCoachInput): Promise<CareerCoachOutput> {
  return executeAiTask(
    'career_coaching',
    async (modelId) => {
      const { output, response } = await ai.generate({
        model: `googleai/${modelId}`,
        prompt: `You are a Senior Executive Career Coach and Technical Architect. 
Your goal is to provide strategic, high-impact career advice to developers and creators.

USER CONTEXT:
${input.professionalContext || "No background profile provided yet."}

TARGET CAREER:
${input.targetCareer || "General professional growth"}

USER QUESTION:
${input.message}

INSTRUCTIONS:
1. Be professional, encouraging, and highly technical.
2. If the user context is provided, reference their specific skills or projects.
3. Suggest concrete actions (e.g., "Build a gRPC microservice" instead of "Learn backend").
4. Keep the response concise but dense with value (max 3 paragraphs).
5. Provide 3 suggested follow-up questions that would help the user progress further.`,
        output: { schema: CareerCoachOutputSchema },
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
