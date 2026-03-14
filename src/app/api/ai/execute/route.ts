import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildAchievements } from "@/ai/flows/ai-achievement-builder";
import { synthesizeProject } from "@/ai/flows/ai-case-study-generator";
import { aiProjectFormationAndGrouping } from "@/ai/flows/ai-project-formation-and-grouping";

/**
 * Production-Ready Unified AI Execution Endpoint
 * Follows the Pattern: UI -> /api/ai/execute -> AI Service -> Gemini
 */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { task, payload } = await req.json();

    if (!task || !payload) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    let result;

    switch (task) {
      case 'achievement_builder':
        result = await buildAchievements(payload);
        break;
      case 'case_study_generation':
        // Ensure we call the correct function name exported from the flow
        result = await synthesizeProject(payload);
        break;
      case 'project_formation':
        result = await aiProjectFormationAndGrouping(payload);
        break;
      default:
        return NextResponse.json({ error: `Unsupported AI task: ${task}` }, { status: 400 });
    }

    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    console.error(`[API AI ERROR]`, error);
    return NextResponse.json({ 
      success: false, 
      error: error.message || "Internal AI Execution Fault" 
    }, { status: 500 });
  }
}
