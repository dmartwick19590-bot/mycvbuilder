"use client"

import React, { useState } from "react"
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
  LayoutGrid,
  Menu,
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet"

const adminNav = [
  { name: "Overview", href: "/admin", icon: LayoutGrid },
  { name: "Performance", href: "/admin/dashboard", icon: BarChart3 },
  { name: "AI Traces", href: "/admin/ai-logs", icon: Zap },
  { name: "System Errors", href: "/admin/errors", icon: ShieldAlert },
  { name: "API Requests", href: "/admin/api-requests", icon: Activity },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const NavContent = () => (
    <>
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
              onClick={() => setMobileOpen(false)}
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
    </>
  )

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-body flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="w-64 border-r bg-white hidden md:flex flex-col shrink-0">
        <NavContent />
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto min-w-0">
        <header className="h-16 border-b bg-white px-4 md:px-8 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="md:hidden">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-10 w-10">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-64 flex flex-col">
                  <SheetTitle className="sr-only">Admin Navigation Menu</SheetTitle>
                  <SheetDescription className="sr-only">Access observability and platform health logs</SheetDescription>
                  <NavContent />
                </SheetContent>
              </Sheet>
            </div>
            <h2 className="text-xs md:text-sm font-black uppercase tracking-widest text-slate-400">
              {adminNav.find(n => n.href === pathname)?.name || "Observability"}
            </h2>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 border border-green-100 text-green-700 text-[10px] font-black uppercase tracking-widest">
               <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
               <span className="hidden sm:inline">System Healthy</span>
               <span className="sm:hidden">OK</span>
             </div>
          </div>
        </header>
        
        <div className="p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
