'use server';
/**
 * @fileOverview AI Career Analyzer Agent.
 * Performs deep analysis of professional data to provide strategic career insights.
 * Includes Structured Profile Extraction, Career Intelligence Layer, and Domain Proficiency Scoring.
 * Updated with GitHub Intelligence synthesis, Skill Gap targeting, and Work Log Grouping.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { createClient } from '@/lib/supabase/server';
import { executeAiTask } from '@/services/ai-gateway';

// Ensure long-running AI tasks don't timeout
export const maxDuration = 60;

const CareerAnalyzerInputSchema = z.object({
  rawProfileData: z.string().describe("Text representation of a CV, resume, GitHub repo list, or profile."),
  targetCareer: z.string().optional().describe("A specific career path the user wants to analyze gaps for."),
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
    projects: z.array(z.object({
      name: z.string(),
      description: z.string(),
      techStack: z.string(),
      achievements: z.array(z.string()).describe("3 professional achievements for this project.")
    })),
    education: z.array(z.string()),
    tools: z.array(z.string())
  }).describe("The structured foundational data extracted from the input."),
  domainProficiency: z.object({
    frontend: z.number().min(0).max(100),
    backend: z.number().min(0).max(100),
    devops: z.number().min(0).max(100),
    ai: z.number().min(0).max(100),
    uiux: z.number().min(0).max(100),
    systemDesign: z.number().min(0).max(100)
  }).describe("Weighted proficiency scores (0-100) for core domains."),
  careerLevel: z.string().describe("Estimated seniority level (e.g., Junior, Mid-Level, Senior, Lead)."),
  estimatedYearsOfExperience: z.string().describe("Estimated total years of professional experience."),
  nextCareerStep: z.string().describe("The logical next professional level or role to aim for."),
  strengths: z.array(z.string()).describe("Key professional strengths and unique selling points."),
  weaknesses: z.array(z.string()).describe("Areas where the profile lacks detail or impact."),
  skillGaps: z.array(z.string()).describe("Recommended skills to learn based on industry trends or the target career."),
  careerSuggestions: z.array(z.object({
    title: z.string(),
    reason: z.string()
  })).describe("Potential career pivot or growth path suggestions."),
  overallRating: z.number().min(1).max(100).describe("Overall Developer Score out of 100."),
  recommendedCvStyle: z.enum(["Minimal", "Developer", "Executive", "Freelancer"]).describe("The optimal template style for this candidate."),
  styleJustification: z.string().describe("Why this CV style is recommended.")
});
export type CareerAnalyzerOutput = z.infer<typeof CareerAnalyzerOutputSchema>;

/**
 * Analyzes a career profile using the AI Gateway.
 * Employs a Career Intelligence Layer to generate strategic insights from raw data.
 * Optimized to handle GitHub Metadata and raw Work Logs.
 */
export async function analyzeCareer(input: CareerAnalyzerInput): Promise<CareerAnalyzerOutput> {
  return executeAiTask(
    'career_analysis',
    async (modelId) => {
      const { output, response } = await ai.generate({
        model: `googleai/${modelId}`,
        prompt: `You are a Senior Executive Talent Architect. Your task is to process raw professional data through four distinct layers:

LAYER 1: FOUNDATION EXTRACTION
- Parse the input into structured entities: Name, Email, Skills, Experience, Projects, Education, and Tools.
- IF GITHUB DATA IS PROVIDED: Synthesize repository names and descriptions into professional project definitions. Extract frameworks and languages as "Skills".
- IF WORK LOGS ARE PROVIDED: Group individual log entries into coherent, named "Projects". For each project, generate 3 high-impact CV achievements using the X-Y-Z formula.

LAYER 2: DOMAIN SCORING
- Evaluate the candidate's proficiency (0-100) in these 6 categories: Frontend, Backend, DevOps, AI, UI/UX, and System Design.

LAYER 3: LEVEL DETECTION
- Estimate total Years of Experience.
- Determine Current Career Level (Junior, Mid-Level, Senior, Staff, Lead).
- Identify the logical Next Career Step.

LAYER 4: CAREER INTELLIGENCE
Analyze the Foundation to provide deep strategic insights:
1. STRENGTHS: Identify 3-5 core professional strengths.
2. WEAKNESSES: Identify critical areas where the profile lacks detail or evidence of success.
3. SKILL GAPS: Recommend 3-5 high-priority technical skills to learn. IF a TARGET CAREER is provided, these skills MUST be the specific technical bridge needed to reach that role from the current baseline.
4. CAREER SUGGESTIONS: Suggest 3 specific growth roles with justifications.

ADDITIONAL METRICS:
- Overall Developer Score (1-100). Be objective and strict. 100 is reserved for world-class technical leaders.
- Recommended CV Style (Minimal, Developer, Executive, or Freelancer).

TARGET CAREER OBJECTIVE: ${input.targetCareer || "General Career Growth"}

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
 * Hardened to ensure serializable responses and robust error tracking.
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

    if (fetchError || !job) throw new Error(`Job not found or inaccessible: ${fetchError?.message || 'Empty'}`);

    // Robust payload parsing to prevent destructuring faults
    const payload = typeof job.payload === 'string' ? JSON.parse(job.payload) : job.payload;
    const { rawProfileData, targetCareer } = payload || {};
    
    if (!rawProfileData) throw new Error("Missing raw profile data in job payload.");

    const result = await analyzeCareer({ rawProfileData, targetCareer });

    // CRITICAL: Ensure the result is strictly serializable for Next.js Server Actions
    const serializableResult = JSON.parse(JSON.stringify(result));

    // Persist result to dedicated table
    await supabase.from('career_analysis').insert([{
      user_id: job.user_id,
      raw_input: rawProfileData.substring(0, 2000),
      insights: serializableResult
    }]);

    await supabase
      .from('ai_jobs')
      .update({ 
        status: 'completed', 
        result: serializableResult,
        updated_at: new Date().toISOString() 
      })
      .eq('id', jobId);

    return { success: true };
  } catch (error: any) {
    const errorMessage = error?.message || "Unknown internal fault during analysis";
    console.error("Career analysis worker failed:", errorMessage);
    
    try {
      // Attempt to mark the job as failed in the database
      await supabase.from('ai_jobs').update({ 
        status: 'failed', 
        error: errorMessage, 
        updated_at: new Date().toISOString() 
      }).eq('id', jobId);
    } catch (dbError) {
      console.error("Critical: Failed to record failure status in DB:", dbError);
    }

    // Return a clean serializable object to prevent "Unexpected response" faults
    return { success: false, error: errorMessage };
  }
}
