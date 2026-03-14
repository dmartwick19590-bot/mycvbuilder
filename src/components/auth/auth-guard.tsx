"use client"

import { useEffect, useState } from "react"
import { useSession } from "@supabase/auth-helpers-react"
import { usePathname, useRouter } from "next/navigation"
import { Loader2, ShieldCheck } from "lucide-react"

const PUBLIC_ROUTES = ["/login", "/portfolio"]

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const session = useSession()
  const router = useRouter()
  const pathname = usePathname()
  
  // Use 'checking' to differentiate between "loading from server" and "definitely no session"
  const [authState, setAuthState] = useState<"checking" | "authenticated" | "unauthenticated">("checking")

  useEffect(() => {
    const isPublicRoute = PUBLIC_ROUTES.some(route => pathname.startsWith(route))

    // Wait for session to resolve from undefined/null during initialization
    if (session === undefined) {
      setAuthState("checking")
      return
    }

    if (!session && !isPublicRoute) {
      setAuthState("unauthenticated")
      router.replace("/login")
    } else if (session && pathname === "/login") {
      setAuthState("authenticated")
      router.replace("/")
    } else {
      setAuthState("authenticated")
    }
  }, [session, pathname, router])

  // Improved loading UI to prevent layout shift and aggressive redirects
  if (authState === "checking") {
    const isPublicRoute = PUBLIC_ROUTES.some(route => pathname.startsWith(route))
    if (isPublicRoute) return <>{children}</>

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background gap-4">
        <div className="h-12 w-12 rounded-2xl brand-gradient flex items-center justify-center text-white shadow-2xl shadow-indigo-500/20 animate-pulse">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div className="flex flex-col items-center gap-1">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Resolyn Secure Gate</p>
          <div className="flex items-center gap-2">
            <Loader2 className="h-3 w-3 animate-spin text-primary" />
            <span className="text-xs font-bold text-slate-500">Verifying Professional Session...</span>
          </div>
        </div>
      </div>
    )
  }

  // If unauthenticated and on a private route, we've already triggered router.replace
  // but we return null to prevent rendering private children briefly.
  const isPublicRoute = PUBLIC_ROUTES.some(route => pathname.startsWith(route))
  if (authState === "unauthenticated" && !isPublicRoute) {
    return null
  }

  return <>{children}</>
}
