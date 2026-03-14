'use server';
/**
 * @fileOverview AI Gateway Service
 * Provides a centralized layer for managing AI request lifecycles.
 * Handles Rate Limiting, Retries, Logging, and Forensic Tracing.
 */

import { createClient } from "@/lib/supabase/server";
import { retryAI } from "@/lib/ai-retry";
import { logAIRequest, logAIError, logAIJobTrace } from "@/lib/logger";

export interface AiTaskMetadata {
  userId?: string;
  model?: string;
  jobId?: string;
  taskType?: string;
}

/**
 * Executes an AI task through the gateway with full infrastructure protection.
 */
export async function executeAiTask<T>(
  taskName: string,
  task: () => Promise<T>,
  metadata: AiTaskMetadata = {}
): Promise<T> {
  const startTime = Date.now();
  const supabase = await createClient();
  
  // 1. Resolve Effective User Context
  let effectiveUserId = metadata.userId;
  if (!effectiveUserId) {
    const { data: { session } } = await supabase.auth.getSession();
    effectiveUserId = session?.user?.id;
  }

  // 2. Gatekeeper: Rate Limit Enforcement (5 req/min)
  if (effectiveUserId) {
    const oneMinuteAgo = new Date(Date.now() - 60000).toISOString();
    const { count } = await supabase
      .from('ai_requests')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', effectiveUserId)
      .gt('created_at', oneMinuteAgo);

    if (count !== null && count >= 5) {
      const errorMsg = "AI Rate Limit Exceeded: 5 requests per minute. Please pause for 60 seconds.";
      await logAIError({
        userId: effectiveUserId,
        error_type: 'GATEWAY_RATE_LIMIT',
        message: errorMsg,
        payload: { taskName, metadata }
      });
      throw new Error(errorMsg);
    }
  }

  // 3. Execution Engine with Resilient Retries
  try {
    const result = await retryAI(task);
    const latency = Date.now() - startTime;

    // 4. Success Telemetry (Standard & Forensic)
    await logAIRequest({
      userId: effectiveUserId,
      model: metadata.model || "gemini-2.0-flash",
      status: "success",
      latency,
      prompt_text: `Task: ${taskName} | Meta: ${JSON.stringify(metadata)}`,
      response_text: JSON.stringify(result).substring(0, 2000) // Truncate response log
    });

    if (metadata.jobId) {
      await logAIJobTrace({
        jobId: metadata.jobId,
        model: metadata.model || "gemini-2.0-flash",
        status: "success",
        latency
      });
    }

    return result;
  } catch (error: any) {
    const latency = Date.now() - startTime;
    const errorMessage = error.message || "Unknown Gateway Error";

    // 5. Failure Forensic Analysis
    await logAIError({
      userId: effectiveUserId,
      error_type: `AI_TASK_FAILURE_${taskName}`,
      message: errorMessage,
      payload: { metadata, latency }
    });

    if (metadata.jobId) {
      await logAIJobTrace({
        jobId: metadata.jobId,
        model: metadata.model || "gemini-2.0-flash",
        status: "error",
        latency,
        error: errorMessage
      });
    }

    throw error;
  }
}
