import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { processQueuedJob } from "@/ai/flows/ai-cv-portfolio-generation";
import { processCareerAnalysisJob } from "@/ai/flows/ai-career-analyzer";
import { processProjectFormationJob } from "@/ai/flows/ai-project-formation-and-grouping";
import { processCaseStudyJob } from "@/ai/flows/ai-case-study-generator";
import { processAchievementRefinementJob } from "@/ai/flows/ai-achievement-builder";

/**
 * DECOUPLED BACKGROUND WORKER API
 * Triggers AI processing logic via standard HTTP POST to bypass Server Action limitations.
 */
export async function POST(req: NextRequest) {
  try {
    const { jobId } = await req.json();
    if (!jobId) {
      return NextResponse.json({ error: "Missing jobId" }, { status: 400 });
    }

    const supabase = await createClient();
    
    // Auth Validation
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Resolve Job Metadata
    const { data: job, error } = await supabase
      .from('ai_jobs')
      .select('type')
      .eq('id', jobId)
      .single();

    if (error || !job) {
      return NextResponse.json({ error: "Job context not found" }, { status: 404 });
    }

    console.log(`[WORKER DISPATCH] Processing job ${jobId} (Type: ${job.type})`);

    let result;
    switch (job.type) {
      case 'cv_optimization':
        result = await processQueuedJob(jobId);
        break;
      case 'career_analysis':
        result = await processCareerAnalysisJob(jobId);
        break;
      case 'project_formation':
        result = await processProjectFormationJob(jobId);
        break;
      case 'case_study_generation':
        result = await processCaseStudyJob(jobId);
        break;
      case 'achievement_refinement':
        result = await processAchievementRefinementJob(jobId);
        break;
      default:
        return NextResponse.json({ error: `Unsupported worker type: ${job.type}` }, { status: 400 });
    }

    return NextResponse.json({ success: true, result });
  } catch (err: any) {
    console.error("[WORKER CRITICAL FAULT]", err.message);
    return NextResponse.json({ 
      error: err.message || "Internal Worker Error",
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    }, { status: 500 });
  }
}
