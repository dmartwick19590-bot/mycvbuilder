"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Briefcase, History, Wand2, TrendingUp } from "lucide-react"
import Link from "next/link"
import { getLogs, getProjects } from "@/lib/store"
import { WorkLog, Project } from "@/lib/types"

export default function Dashboard() {
  const [logs, setLogs] = useState<WorkLog[]>([])
  const [projects, setProjects] = useState<Project[]>([])

  useEffect(() => {
    setLogs(getLogs())
    setProjects(getProjects())
  }, [])

  return (
    <div className="container mx-auto max-w-7xl p-6 space-y-8">
      <header className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-headline text-4xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back. Your professional story is being built.</p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline">
            <Link href="/logs">
              <Plus className="mr-2 h-4 w-4" /> Add Log
            </Link>
          </Button>
          <Button asChild className="bg-primary hover:bg-primary/90">
            <Link href="/generator">
              <Wand2 className="mr-2 h-4 w-4" /> Generate CV
            </Link>
          </Button>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Work Logs</CardTitle>
            <History className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{logs.length}</div>
            <p className="text-xs text-muted-foreground">Entries captured automatically</p>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Projects Formed</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{projects.length}</div>
            <p className="text-xs text-muted-foreground">Logical work groupings</p>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Career Growth</CardTitle>
            <TrendingUp className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12%</div>
            <p className="text-xs text-muted-foreground">Increase in log activity this month</p>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Ready</CardTitle>
            <Wand2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{logs.length > 5 ? "Ready" : "Need more data"}</div>
            <p className="text-xs text-muted-foreground">Based on work log depth</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="font-headline">Recent Logs</CardTitle>
            <CardDescription>Your latest daily work entries</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {logs.length > 0 ? (
                logs.slice(0, 5).map((log) => (
                  <div key={log.id} className="flex flex-col gap-1 border-b border-border pb-3 last:border-0 last:pb-0">
                    <span className="text-sm text-muted-foreground">
                      {new Date(log.createdAt).toLocaleDateString()}
                    </span>
                    <p className="text-sm leading-relaxed">{log.content}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No logs yet. Start by adding one!</p>
              )}
            </div>
            {logs.length > 5 && (
              <Button asChild variant="link" className="mt-4 p-0 h-auto">
                <Link href="/logs">View all logs</Link>
              </Button>
            )}
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="font-headline">Active Projects</CardTitle>
            <CardDescription>Current projects being tracked</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {projects.length > 0 ? (
                projects.slice(0, 5).map((project) => (
                  <div key={project.id} className="flex items-center justify-between border-b border-border pb-3 last:border-0 last:pb-0">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-medium">{project.name}</span>
                      <span className="text-xs text-muted-foreground">{project.techStack}</span>
                    </div>
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/projects`}>View</Link>
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No projects formed. Use the log analyser.</p>
              )}
            </div>
            {projects.length > 5 && (
              <Button asChild variant="link" className="mt-4 p-0 h-auto">
                <Link href="/projects">View all projects</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
