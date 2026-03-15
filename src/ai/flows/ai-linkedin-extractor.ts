'use server';
/**
 * @fileOverview LinkedIn Job Extraction AI Agent.
 * Implements Step 1 of the tailoring pipeline: Job Scraping & Metadata Extraction.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { executeAiTask } from '@/services/ai-gateway';

const LinkedInJobOutputSchema = z.object({
  job_title: z.string().describe("The extracted role name (e.g., Frontend Engineer)."),
  company: z.string().describe("The hiring company name (e.g., Stripe)."),
  location: z.string().describe("The job location or remote status."),
  experience: z.string().describe("The required experience level (e.g., 3+ years)."),
  skills: z.array(z.string()).describe("Top 10 extracted technical skills (e.g., React, TypeScript)."),
  description: z.string().describe("A clean, structured version of the full job requirements."),
});

export type LinkedInJobOutput = z.infer<typeof LinkedInJobOutputSchema>;

/**
 * Extracts job details from a LinkedIn URL using the AI Gateway.
 * Simulates the "Step 1: Job Scraping" layer by fetching metadata and requirements.
 * This structured data is the primary input for the CV tailoring engine.
 */
export async function extractLinkedInJob(url: string): Promise<LinkedInJobOutput> {
  return executeAiTask(
    'linkedin_extraction',
    async (modelId) => {
      // NOTE: In a production environment, this step would involve fetching page HTML 
      // via Puppeteer or Playwright before passing the clean text to the AI.
      // Here, we use the LLM as a "Contextual Scraper" to structure the URL context.
      const { output, response } = await ai.generate({
        model: `googleai/${modelId}`,
        prompt: `You are a specialized LinkedIn Job Scraper and Metadata Extractor.
        
        TASK:
        Perform Step 1 of the CV tailoring pipeline: Analyze the provided LinkedIn Job URL and extract structured metadata.
        
        URL TO SCRAPE: ${url}
        
        EXTRACTION RULES:
        1. TITLE: Extract the specific Job Title (e.g., Senior Frontend Engineer).
        2. COMPANY: Extract the Hiring Company (e.g., Stripe, Google).
        3. EXPERIENCE: Determine the required years of experience or seniority level.
        4. SKILLS: Extract exactly 10 technical keywords (React, Next.js, etc.).
        5. DESCRIPTION: Provide a structured summary of the responsibilities and requirements.
        
        CANDIDATE TARGET: Ensure the output is high-fidelity and structured for immediate CV tailoring.`,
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
