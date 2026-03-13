"use client"

import * as React from "react"
import {
  LayoutDashboard,
  Briefcase,
  History,
  Wand2,
  LogOut,
  Plus,
  Globe,
  UserCircle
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

const navItems = [
  { name: "Dashboard", icon: LayoutDashboard, href: "/" },
  { name: "Career Profile", icon: UserCircle, href: "/profile" },
  { name: "Work Logs", icon: History, href: "/logs" },
  { name: "Projects", icon: Briefcase, href: "/projects" },
  { name: "Timeline", icon: History, href: "/timeline" },
  { name: "AI Generator", icon: Wand2, href: "/generator" },
  { name: "Public Portfolio", icon: Globe, href: "/portfolio" },
]

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = useSupabaseClient()
  const session = useSession()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/login")
  }

  return (
    <Sidebar collapsible="icon" className="border-r border-border bg-card">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <Wand2 className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-xl font-bold tracking-tight group-data-[collapsible=icon]:hidden text-foreground">
              WorkCV
            </span>
            {session?.user?.email ? (
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider group-data-[collapsible=icon]:hidden">
                {session.user.email.split('@')[0]}
              </span>
            ) : null}
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="px-3">
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.name}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={item.name}
                className="rounded-xl h-10 px-4 data-[active=true]:bg-primary/10 data-[active=true]:text-primary"
              >
                <Link href={item.href}>
                  <item.icon className="h-4 w-4" />
                  <span className="font-medium">{item.name}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
        <SidebarSeparator className="my-6 opacity-50" />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Add New Project" className="rounded-xl border border-dashed border-border hover:border-primary/50 hover:bg-primary/5">
              <Link href="/projects/new">
                <Plus className="h-4 w-4" />
                <span className="font-semibold">New Project</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleSignOut} tooltip="Sign out" className="rounded-xl hover:bg-destructive/10 hover:text-destructive transition-colors">
              <LogOut className="h-4 w-4" />
              <span className="font-medium">{session ? "Sign out" : "Sign in"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}