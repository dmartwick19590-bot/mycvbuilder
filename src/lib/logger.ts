import { createClient } from "@/lib/supabase/server"

export async function logAIRequest(data: {
  userId?: string
  model: string
  status: "success" | "error"
  latency: number
  error?: string
}) {
  const supabase = await createClient()

  await supabase.from("ai_requests").insert({
    user_id: data.userId,
    model: data.model,
    status: data.status,
    latency_ms: data.latency,
    error: data.error ?? null
  })
}
