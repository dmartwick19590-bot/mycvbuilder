
"use client"

import { useEffect, useState } from "react"
import { useSession } from "@supabase/auth-helpers-react"
import { usePathname, useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

const PUBLIC_ROUTES = ["/login", "/portfolio"]

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const session = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if the current route is public (or a dynamic public route like /portfolio/projects/...)
    const isPublicRoute = PUBLIC_ROUTES.some(route => pathname.startsWith(route))

    if (!isPublicRoute && !session) {
      router.replace("/login")
    } else {
      setLoading(false)
    }
  }, [session, pathname, router])

  if (loading && !PUBLIC_ROUTES.some(route => pathname.startsWith(route))) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return <>{children}</>
}
