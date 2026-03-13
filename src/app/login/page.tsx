"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useSupabaseClient, useSession } from "@supabase/auth-helpers-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

export default function LoginPage() {
  const router = useRouter()
  const supabase = useSupabaseClient()
  const session = useSession()
  const { toast } = useToast()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn")

  const handleAuth = async () => {
    setIsLoading(true)
    const values = { email, password }

    try {
      let response
      if (mode === "signIn") {
        response = await supabase.auth.signInWithPassword(values)
      } else {
        response = await supabase.auth.signUp(values)
      }

      const { error, data } = response
      if (error) throw error

      toast({
        title: mode === "signIn" ? "Welcome back!" : "Account created",
        description:
          mode === "signIn"
            ? "You are now signed in. Redirecting…"
            : "Check your inbox to confirm your email.",
      })

      if (mode === "signIn") {
        router.replace("/")
      }
    } catch (error) {
      toast({
        title: "Authentication failed",
        description: (error as Error)?.message ?? "Something went wrong.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (session) {
    return (
      <div className="mx-auto flex max-w-lg flex-col gap-6 px-4 py-10 text-center">
        <h1 className="text-2xl font-semibold">You are already signed in</h1>
        <p className="text-sm text-muted-foreground">
          If you want to sign in with a different account, sign out first.
        </p>
        <Button onClick={() => router.push("/")}>Go to dashboard</Button>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6 px-4 py-10">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold">Sign in to WorkCV</h1>
        <p className="text-sm text-muted-foreground">
          Sign in with email and password to keep your data synced.
        </p>
      </div>
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
          />
        </div>
        <Button
          onClick={handleAuth}
          disabled={isLoading || !email || !password}
          className="w-full"
        >
          {mode === "signIn" ? "Sign in" : "Create account"}
        </Button>
        <Button
          variant="link"
          onClick={() => setMode(mode === "signIn" ? "signUp" : "signIn")}
        >
          {mode === "signIn" ? "Create a new account" : "Have an account? Sign in"}
        </Button>
      </div>
    </div>
  )
}
