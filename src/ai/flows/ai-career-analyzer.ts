'use server';
/**
 * @fileOverview AI Career Analyzer Agent.
 * Performs deep analysis of professional data to provide strategic career insights.
 * Includes Structured Profile Extraction and a Career Intelligence Layer.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { createClient } from '@/lib/supabase/server';
import { executeAiTask } from '@/services/ai-gateway';

const CareerAnalyzerInputSchema = z.object({
  rawProfileData: z.string().describe("Text representation of a CV, resume, or profile."),
});
export type CareerAnalyzerInput = z.infer<typeof CareerAnalyzerInputSchema>;

const CareerAnalyzerOutputSchema = z.object({
  extractedProfile: z.object({
    name: z.string().optional(),
    email: z.string().optional(),
    skills: z.array(z.string()),
    experience: z.array(z.object({
      role: z.string(),
      company: z.string().optional(),
      years: z.number().optional()
    })),
    projects: z.array(z.string()),
    education: z.array(z.string()),
    tools: z.array(z.string())
  }).describe("The structured foundational data extracted from the input."),
  strengths: z.array(z.string()).describe("Key professional strengths and unique selling points."),
  weaknesses: z.array(z.string()).describe("Areas where the profile lacks detail or impact."),
  skillGaps: z.array(z.string()).describe("Missing technical or soft skills relative to current industry trends."),
  careerSuggestions: z.array(z.object({
    title: z.string(),
    reason: z.string()
  })).describe("Potential career pivot or growth path suggestions."),
  overallRating: z.number().min(1).max(10).describe("Professional impact score out of 10."),
  recommendedCvStyle: z.enum(["Minimal", "Developer", "Executive", "Freelancer"]).describe("The optimal template style for this candidate."),
  styleJustification: z.string().describe("Why this CV style is recommended.")
});
export type CareerAnalyzerOutput = z.infer<typeof CareerAnalyzerOutputSchema>;

/**
 * Analyzes a career profile using the AI Gateway.
 * Employs a Career Intelligence Layer to generate strategic insights from raw data.
 */
export async function analyzeCareer(input: CareerAnalyzerInput): Promise<CareerAnalyzerOutput> {
  return executeAiTask(
    'career_analysis',
    async (modelId) => {
      const { output, response } = await ai.generate({
        model: `googleai/${modelId}`,
        prompt: `You are a Senior Executive Talent Architect. Your task is to process raw professional data through two distinct layers:

LAYER 1: FOUNDATION EXTRACTION
- Parse the input into structured entities: Name, Email, Skills, Experience, Projects, Education, and Tools.

LAYER 2: CAREER INTELLIGENCE
Analyze the Foundation extracted in Layer 1 to provide deep strategic insights:
1. STRENGTHS: Identify 3-5 core professional strengths and unique competitive advantages.
2. WEAKNESSES: Identify 3 critical areas where the profile lacks detail, impact, or evidence of success ("Professional Amnesia").
3. MISSING SKILLS: Highlight 3-5 high-demand skill gaps based on industry trends for the candidate's current trajectory.
4. CAREER SUGGESTIONS: Suggest 3 specific growth paths or pivot opportunities with justifications.

ADDITIONAL METRICS:
- Impact Rating (1-10) for current presentation.
- Recommended CV Style (Minimal, Developer, Executive, or Freelancer) with justification.

RAW PROFILE DATA:
${input.rawProfileData}`,
        output: { schema: CareerAnalyzerOutputSchema },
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

/**
 * Server-side worker for background career analysis jobs.
 */
export async function processCareerAnalysisJob(jobId: string) {
  const supabase = await createClient();
  
  try {
    const { data: job, error: fetchError } = await supabase
      .from('ai_jobs')
      .update({ status: 'processing', updated_at: new Date().toISOString() })
      .eq('id', jobId)
      .select('*')
      .single();

    if (fetchError || !job) throw new Error("Job not found.");

    const { rawProfileData } = job.payload as any;
    const result = await analyzeCareer({ rawProfileData });

    // Persist result to dedicated table
    await supabase.from('career_analysis').insert([{
      user_id: job.user_id,
      raw_input: rawProfileData.substring(0, 2000),
      insights: result
    }]);

    await supabase.from('ai_jobs').update({ status: 'completed', result }).eq('id', jobId);

    return { success: true };
  } catch (error: any) {
    console.error("Career analysis worker failed:", error?.message || error);
    await supabase.from('ai_jobs').update({ status: 'failed', error: error.message }).eq('id', jobId);
    return { success: false, error: error.message };
  }
}
