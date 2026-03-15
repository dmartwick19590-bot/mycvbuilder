import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * @fileOverview Supabase Auth Middleware for Next.js.
 * This middleware ensures the session is refreshed and cookies are correctly synced
 * between the browser and the server, preventing redirect loops and 
 * ensuring that the middleware module is correctly detected by Next.js.
 */
export async function middleware(req: NextRequest) {
  // FIX: Skip server actions to prevent "Unexpected response" errors in Next.js 15
  // This ensures the middleware doesn't intercept the action's internal JSON response
  const isServerAction =
    req.method === "POST" &&
    req.headers.get("next-action") !== null;

  if (isServerAction) {
    return NextResponse.next();
  }

  const res = NextResponse.next()
  
  // Create a middleware client to refresh the session
  const supabase = createMiddlewareClient({ req, res })
  
  // Refresh the session if it exists, ensuring the cookie is valid for server actions
  await supabase.auth.getSession()
  
  return res
}

// Optionally specify which routes this middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
