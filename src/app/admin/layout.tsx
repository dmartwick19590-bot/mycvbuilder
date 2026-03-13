"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { 
  BarChart3, 
  Activity, 
  AlertCircle, 
  Search, 
  Database, 
  Zap, 
  ShieldAlert,
  ChevronRight,
  LayoutGrid
} from "lucide-react"

const adminNav = [
  { name: "Overview", href: "/admin", icon: LayoutGrid },
  { name: "Performance", href: "/admin/dashboard", icon: BarChart3 },
  { name: "AI Traces", href: "/admin/ai-logs", icon: Zap },
  { name: "System Errors", href: "/admin/errors", icon: ShieldAlert },
  { name: "API Requests", href: "/admin/api-requests", icon: Activity },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-body">
      {/* Admin Sidebar */}
      <aside className="w-64 border-r bg-white flex flex-col shrink-0">
        <div className="p-6 border-b">
          <div className="flex items-center gap-2 mb-1">
            <Database className="h-5 w-5 text-primary" />
            <h1 className="font-headline font-black tracking-tight text-xl text-slate-900">Resolyn Admin</h1>
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Internal Observability</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {adminNav.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all group",
                  isActive 
                    ? "bg-primary text-white shadow-lg shadow-primary/20" 
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <item.icon className={cn("h-4 w-4", isActive ? "text-white" : "text-slate-400 group-hover:text-primary")} />
                {item.name}
              </Link>
            )
          })}
        </nav>
        
        <div className="p-4 border-t">
          <Link href="/" className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-400">
            Back to App <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-16 border-b bg-white px-8 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-sm font-black uppercase tracking-widest text-slate-400">
            {adminNav.find(n => n.href === pathname)?.name || "Observability"}
          </h2>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 border border-green-100 text-green-700 text-[10px] font-black uppercase tracking-widest">
               <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
               System Healthy
             </div>
          </div>
        </header>
        
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
