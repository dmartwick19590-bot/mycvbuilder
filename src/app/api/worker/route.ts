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
 * Ensures strictly serializable JSON responses to prevent "Unexpected response" faults.
 */
export async function POST(req: NextRequest) {
  try {
    // 1. Capture and Log Request
    const body = await req.json().catch(() => ({}));
    console.log("[WORKER API] Worker request incoming:", body);

    const { jobId } = body;
    if (!jobId) {
      console.warn("[WORKER API] Missing jobId in payload");
      return NextResponse.json({ error: "Missing jobId" }, { status: 400 });
    }

    const supabase = await createClient();
    
    // 2. Auth Validation
    const { data: { session }, error: authError } = await supabase.auth.getSession();
    if (authError || !session) {
      console.warn("[WORKER API] Unauthorized access attempt", authError);
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 3. Resolve Job Metadata
    const { data: job, error: jobFetchError } = await supabase
      .from('ai_jobs')
      .select('type')
      .eq('id', jobId)
      .single();

    if (jobFetchError || !job) {
      console.error(`[WORKER API] Job context not found for ID: ${jobId}`, jobFetchError);
      return NextResponse.json({ error: "Job context not found" }, { status: 404 });
    }

    // SAFER: Explicit job type validation
    if (!job.type) {
      throw new Error("Job type missing");
    }

    console.log(`[WORKER DISPATCH] Processing job ${jobId} (Type: ${job.type})`);

    // 4. Execution Switch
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
        console.warn(`[WORKER API] Unsupported worker type: ${job.type}`);
        return NextResponse.json({ error: `Unsupported worker type: ${job.type}` }, { status: 400 });
    }

    // SAFER: Use native NextResponse.json for automatic serialization
    return NextResponse.json({ 
      success: true, 
      result
    });

  } catch (error: any) {
    // CRITICAL: Log the real error to the server console for forensic analysis
    console.error("WORKER CRITICAL FAULT:", error);

    return NextResponse.json({ 
      error: "Worker failed",
      message: error?.message || "Unknown server-side exception",
      stack: process.env.NODE_ENV === 'development' ? error?.stack : undefined
    }, { status: 500 });
  }
}
