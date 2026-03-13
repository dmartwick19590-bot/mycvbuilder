
"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Briefcase, History, Wand2, ChevronRight, Loader2 } from "lucide-react"
import Link from "next/link"
import { getLogs, getProjects } from "@/lib/store"
import { WorkLog, Project } from "@/lib/types"

export default function Dashboard() {
  const [logs, setLogs] = useState<WorkLog[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      const [fetchedLogs, fetchedProjects] = await Promise.all([
        getLogs(),
        getProjects()
      ])
      setLogs(fetchedLogs)
      setProjects(fetchedProjects)
      setLoading(false)
    }
    fetchData()
  }, [])

  return (
    <div className="container mx-auto max-w-5xl p-6 space-y-12">
      {/* Top Header Section */}
      <header className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between py-4 border-b border-white/5">
        <div className="space-y-1">
          <h1 className="font-headline text-3xl font-bold tracking-tight text-foreground">WorkCV</h1>
          <p className="text-muted-foreground text-sm italic">"A work journal that automatically becomes your CV."</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline" className="border-white/10 hover:bg-white/5">
            <Link href="/logs">
              <Plus className="mr-2 h-4 w-4" /> Add Work Log
            </Link>
          </Button>
          <Button asChild variant="outline" className="border-white/10 hover:bg-white/5">
            <Link href="/projects/new">
              <Plus className="mr-2 h-4 w-4" /> Add Project
            </Link>
          </Button>
          <Button asChild className="bg-primary hover:bg-primary/90 text-white font-semibold">
            <Link href="/generator">
              <Wand2 className="mr-2 h-4 w-4" /> Generate CV
            </Link>
          </Button>
        </div>
      </header>

      {loading ? (
        <div className="flex justify-center p-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-12">
          {/* Recent Work Logs Section */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-2xl font-bold flex items-center gap-2">
                <History className="h-5 w-5 text-muted-foreground" />
                Recent Work Logs
              </h2>
              <Button asChild variant="link" className="text-muted-foreground hover:text-foreground">
                <Link href="/logs" className="flex items-center gap-1 text-sm">
                  View All Logs <ChevronRight className="h-3 w-3" />
                </Link>
              </Button>
            </div>
            
            <Card className="glass-card border-white/5 overflow-hidden">
              <CardContent className="p-0">
                {logs.length > 0 ? (
                  <ul className="divide-y divide-white/5">
                    {logs.slice(0, 5).map((log) => (
                      <li key={log.id} className="p-4 flex items-start gap-3 group hover:bg-white/5 transition-colors">
                        <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary/60" />
                        <div className="flex-1 space-y-1">
                          <p className="text-sm leading-relaxed text-foreground/90">{log.content}</p>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">
                            {new Date(log.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="p-12 text-center space-y-3">
                    <p className="text-muted-foreground italic">No logs captured today yet.</p>
                    <Button asChild variant="secondary" size="sm">
                      <Link href="/logs">Log your first task</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          {/* Projects Section */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-2xl font-bold flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-muted-foreground" />
                Projects
              </h2>
              <Button asChild variant="link" className="text-muted-foreground hover:text-foreground">
                <Link href="/projects" className="flex items-center gap-1 text-sm">
                  Manage Projects <ChevronRight className="h-3 w-3" />
                </Link>
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {projects.length > 0 ? (
                projects.slice(0, 4).map((project) => (
                  <Link key={project.id} href={`/projects/${project.id}`}>
                    <Card className="glass-card h-full hover:border-primary/50 transition-all group">
                      <CardHeader className="p-4 pb-2">
                        <CardTitle className="text-sm font-bold truncate group-hover:text-primary transition-colors">
                          {project.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-4 pt-0">
                        <p className="text-[10px] text-muted-foreground line-clamp-1 mb-2">
                          {project.techStack || "No stack specified"}
                        </p>
                        <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-primary/40 w-2/3" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))
              ) : (
                <Card className="col-span-full glass-card border-dashed border-white/10 p-8 flex flex-col items-center justify-center text-center space-y-4">
                  <Briefcase className="h-8 w-8 text-muted-foreground/30" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium">No projects yet</p>
                    <p className="text-xs text-muted-foreground">The AI can help you group logs into projects.</p>
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/logs">Analyze Logs</Link>
                  </Button>
                </Card>
              )}
              
              <Link href="/projects/new">
                <Card className="h-full border-dashed border-white/10 bg-transparent hover:bg-white/5 transition-colors flex flex-col items-center justify-center p-4 min-h-[120px]">
                  <Plus className="h-6 w-6 text-muted-foreground mb-2" />
                  <span className="text-xs font-semibold text-muted-foreground">New Project</span>
                </Card>
              </Link>
            </div>
          </section>
        </div>
      )}

      {/* Footer / Helper */}
      <footer className="pt-12 text-center">
        <p className="text-xs text-muted-foreground opacity-50 font-mono tracking-tighter">
          CAPTURE SMALL UPDATES • BUILD A PROFESSIONAL LEGACY
        </p>
      </footer>
    </div>
  )
}
