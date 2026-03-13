import { createClient } from "@/lib/supabase/server"

export async function logAIRequest(data: {
  userId?: string
  model: string
  status: "success" | "error"
  latency: number
  error?: string
  prompt_text?: string
  response_text?: string
  prompt_tokens?: number
  completion_tokens?: number
}) {
  const supabase = await createClient()

  await supabase.from("ai_requests").insert({
    user_id: data.userId,
    model: data.model,
    status: data.status,
    latency_ms: data.latency,
    error: data.error ?? null,
    prompt_text: data.prompt_text,
    response_text: data.response_text,
    prompt_tokens: data.prompt_tokens,
    completion_tokens: data.completion_tokens
  })
}
