import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const AtsScoreInputSchema = z.object({
  optimizedProfile: z.any(),
  jobAnalysis: z.any(),
});

export const AtsScoreOutputSchema = z.object({
  matchScore: z.number().min(0).max(100),
  matchedKeywords: z.array(z.string()),
  missingKeywords: z.array(z.string()),
  improvementSuggestions: z.array(z.string()),
  markdownContent: z.string().describe('Full markdown CV representation'),
});

export const atsScorePrompt = ai.definePrompt({
  name: 'atsScorePrompt',
  input: { schema: AtsScoreInputSchema },
  output: { schema: AtsScoreOutputSchema },
  config: {
    temperature: 0.4,
  },
  prompt: `You are an ATS Scoring Engine. Compare the optimized profile against the job requirements.

JOB REQUIREMENTS:
- Skills: {{{jobAnalysis.hardSkills}}}
- Keywords: {{{jobAnalysis.keywords}}}

CANDIDATE PROFILE:
{{{optimizedProfile}}}

1. Calculate a MATCH SCORE (0-100%).
2. List matched keywords.
3. List missing high-priority keywords.
4. Provide 3 specific improvement suggestions.
5. Generate a final markdown version of the full CV.`,
});
