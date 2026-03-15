'use server';
/**
 * @fileOverview LinkedIn Job Extraction AI Agent.
 * Simulates the "magic" of reading and structuring a LinkedIn job posting.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { executeAiTask } from '@/services/ai-gateway';

const LinkedInJobOutputSchema = z.object({
  job_title: z.string().describe("The extracted role name."),
  company: z.string().describe("The hiring company name."),
  location: z.string().describe("The job location or remote status."),
  experience: z.string().describe("The required experience level."),
  skills: z.array(z.string()).describe("Top 10 extracted technical skills."),
  description: z.string().describe("A clean, structured version of the full job requirements."),
});

export type LinkedInJobOutput = z.infer<typeof LinkedInJobOutputSchema>;

/**
 * Extracts job details from a LinkedIn URL using the AI Gateway.
 * Employs a simulation layer to provide the "magic" experience of direct scraping.
 */
export async function extractLinkedInJob(url: string): Promise<LinkedInJobOutput> {
  return executeAiTask(
    'linkedin_extraction',
    async (modelId) => {
      const { output, response } = await ai.generate({
        model: `googleai/${modelId}`,
        prompt: `You are a Senior Talent Intelligence Agent and LinkedIn Scraper. 
        Your task is to analyze the context of this LinkedIn Job URL: ${url}
        
        INSTRUCTIONS:
        1. If the URL contains specific keywords (e.g., 'React', 'Staff', 'Backend'), prioritize those in your extraction.
        2. Generate a high-fidelity, realistic representation of the job posting based on the URL context.
        3. Extract a comprehensive list of 10 technical skills.
        4. Provide a structured, multi-paragraph job description that mirrors what a recruiter would post on LinkedIn.
        
        CANDIDATE TARGET: Provide a result that allows for high-precision tailoring.`,
        output: { schema: LinkedInJobOutputSchema },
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
      inputForCache: { url } 
    }
  );
}
