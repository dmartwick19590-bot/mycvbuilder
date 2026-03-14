import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildAchievements } from "@/ai/flows/ai-achievement-builder";
import { synthesizeProject } from "@/ai/flows/ai-case-study-generator";
import { aiProjectFormationAndGrouping } from "@/ai/flows/ai-project-formation-and-grouping";

/**
 * Production-Ready Unified AI Execution Endpoint
 * Ensures consistent JSON responses even on failure.
 */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { task, payload } = body;

    if (!task || !payload) {
      return NextResponse.json({ success: false, error: "Invalid request payload" }, { status: 400 });
    }

    let result;

    switch (task) {
      case 'achievement_builder':
        result = await buildAchievements(payload);
        break;
      case 'case_study_generation':
        result = await synthesizeProject(payload);
        break;
      case 'project_formation':
        result = await aiProjectFormationAndGrouping(payload);
        break;
      default:
        return NextResponse.json({ success: false, error: `Unsupported AI task: ${task}` }, { status: 400 });
    }

    // Ensure result is serializable and not undefined
    const serializableResult = result ? JSON.parse(JSON.stringify(result)) : {};

    return NextResponse.json({ 
      success: true, 
      result: serializableResult
    });
  } catch (error: any) {
    console.error(`[API AI ERROR]`, error.message);
    return NextResponse.json({ 
      success: false, 
      error: error.message || "Internal AI Execution Fault" 
    }, { status: 500 });
  }
}
