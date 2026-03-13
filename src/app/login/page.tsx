
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSupabaseClient, useSession } from "@supabase/auth-helpers-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Sparkles, Briefcase, Wand2, ShieldCheck } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const supabase = useSupabaseClient()
  const session = useSession()
  const { toast } = useToast()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn")

  // Fix: Move redirection to useEffect to avoid updating Router during render
  useEffect(() => {
    if (session) {
      router.replace("/")
    }
  }, [session, router])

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

  // Prevent flash of content if already logged in
  if (session) {
    return null
  }

  return (
    <div className="flex min-h-screen bg-slate-50 font-body">
      {/* Left Panel: Branding & Features with Brand Gradient */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 brand-gradient p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
            <Sparkles className="h-8 w-8 text-white" />
          </div>
          <span className="text-2xl font-black tracking-tighter">WorkCV</span>
        </div>

        <div className="space-y-12">
          <h2 className="text-5xl font-black leading-[1.1] tracking-tight">
            Turn your daily work <br /> into a professional <br /> legacy.
          </h2>
          <div className="grid gap-8">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-white/10 rounded-lg"><Briefcase className="h-5 w-5" /></div>
              <div>
                <p className="font-bold text-lg">Project Tracking</p>
                <p className="text-white/70 text-sm">Organize scattered work logs into cohesive projects.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="p-2 bg-white/10 rounded-lg"><Wand2 className="h-5 w-5" /></div>
              <div>
                <p className="font-bold text-lg">AI CV Generation</p>
                <p className="text-white/70 text-sm">Automatically generate impact-focused bullet points.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="p-2 bg-white/10 rounded-lg"><ShieldCheck className="h-5 w-5" /></div>
              <div>
                <p className="font-bold text-lg">Live Portfolio</p>
                <p className="text-white/70 text-sm">A real-time link that showcases your technical growth.</p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-white/50 text-xs font-mono tracking-widest uppercase">
          © 2025 WorkCV • Powered by AI
        </p>
      </div>

      {/* Right Panel: Auth Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-8">
        <div className="w-full max-w-sm space-y-10">
          <div className="text-center space-y-2 lg:hidden">
             <div className="brand-gradient inline-block p-3 rounded-2xl mb-4">
               <Sparkles className="h-8 w-8 text-white" />
             </div>
             <h1 className="text-3xl font-black tracking-tight">WorkCV</h1>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {mode === "signIn" ? "Sign in to Dashboard" : "Join WorkCV"}
            </h2>
            <p className="text-slate-500 text-sm">
              {mode === "signIn" 
                ? "Enter your credentials to access your professional records." 
                : "Start capturing your career journey today."}
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="h-12 bg-white border-slate-200"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="h-12 bg-white border-slate-200"
              />
            </div>
            <Button
              onClick={handleAuth}
              disabled={isLoading || !email || !password}
              className="w-full h-12 text-md font-bold brand-gradient hover:opacity-90 shadow-lg shadow-indigo-500/20"
            >
              {isLoading ? "Processing..." : (mode === "signIn" ? "Sign In" : "Create Account")}
            </Button>
            
            <div className="text-center pt-4">
              <button
                onClick={() => setMode(mode === "signIn" ? "signUp" : "signIn")}
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-500 underline-offset-4 hover:underline"
              >
                {mode === "signIn" ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
