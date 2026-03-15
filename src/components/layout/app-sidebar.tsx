"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import {
  LayoutDashboard,
  Briefcase,
  History,
  Wand2,
  LogOut,
  Plus,
  Globe,
  UserCircle,
  Sparkles,
  ShieldCheck,
  Bug,
  Activity,
  BrainCircuit
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useSession, useSupabaseClient } from "@supabase/auth-helpers-react"
import { cn } from "@/lib/utils"

const navItems = [
  { name: "Dashboard", icon: LayoutDashboard, href: "/" },
  { name: "Career Profile", icon: UserCircle, href: "/profile" },
  { name: "Work Logs", icon: History, href: "/logs" },
  { name: "Projects", icon: Briefcase, href: "/projects" },
  { name: "Timeline", icon: History, href: "/timeline" },
  { name: "AI Analyzer", icon: BrainCircuit, href: "/analyzer" },
  { name: "AI Generator", icon: Wand2, href: "/generator" },
  { name: "Public Portfolio", icon: Globe, href: "/portfolio" },
  { name: "Observability", icon: ShieldCheck, href: "/admin/dashboard" },
  { name: "AI Debug", icon: Bug, href: "/admin/ai-debug" },
]

export function AppSidebar() {
  const [mounted, setMounted] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const supabase = useSupabaseClient()
  const session = useSession()

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/login")
  }

  const userPrefix = session?.user?.email 
    ? session.user.email.split('@')[0] 
    : null;

  // Prevent hydration mismatch by returning a placeholder until mounted
  if (!mounted) {
    return (
      <Sidebar collapsible="icon" className="border-r border-slate-200 bg-white">
        <SidebarHeader className="p-4">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl brand-gradient text-white shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-xl font-bold tracking-tight brand-text-gradient">
                Resolyn
              </span>
            </div>
          </div>
        </SidebarHeader>
      </Sidebar>
    );
  }

  return (
    <Sidebar collapsible="icon" className="border-r border-slate-200 bg-white">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl brand-gradient text-white shadow-lg shadow-indigo-500/20 shrink-0">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-xl font-bold tracking-tight group-data-[collapsible=icon]:hidden brand-text-gradient">
              Resolyn
            </span>
            {userPrefix && (
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider group-data-[collapsible=icon]:hidden truncate">
                {userPrefix}
              </span>
            )}
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="px-3">
        <SidebarMenu>
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <SidebarMenuItem key={item.name}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  tooltip={item.name}
                  className={cn(
                    "rounded-xl h-11 px-4 transition-all duration-200 group",
                    isActive 
                      ? "bg-[#EEF2FF] text-[#4F46E5] hover:bg-[#EEF2FF]" 
                      : "hover:bg-slate-50 text-slate-600"
                  )}
                >
                  <Link href={item.href}>
                    <item.icon className={cn(
                      "h-4 w-4 transition-colors",
                      isActive ? "text-[#4F46E5]" : "text-slate-400 group-hover:text-slate-600"
                    )} />
                    <span className="font-semibold tracking-tight">{item.name}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
        <SidebarSeparator className="my-6 opacity-50" />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Add New Project" className="rounded-xl h-11 border border-dashed border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all">
              <Link href="/projects/new">
                <Plus className="h-4 w-4 text-indigo-500" />
                <span className="font-semibold text-slate-600">New Project</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleSignOut} tooltip="Sign out" className="rounded-xl h-11 hover:bg-red-50 hover:text-red-600 transition-colors">
              <LogOut className="h-4 w-4" />
              <span className="font-medium">{session ? "Sign out" : "Sign in"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
