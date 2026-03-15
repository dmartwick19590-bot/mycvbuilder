"use client"

import { useState, useEffect } from "react"
import { getProjects, getLogs } from "@/lib/store"
import { Project, WorkLog } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ArrowRight, Github, ExternalLink, Briefcase, Search, History, Loader2, Wrench, Building2 } from "lucide-react"
import Link from "next/link"

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [logs, setLogs] = useState<WorkLog[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [p, l] = await Promise.all([getProjects(), getLogs()])
        setProjects(p)
        setLogs(l)
      } catch (error) {
        console.error("Failed to load projects page data", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.techStack.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.context.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getLogCount = (projectId: string) => {
    return logs.filter(l => l.projectId === projectId).length
  }

  if (loading) {
    return (
      <div className="container mx-auto p-20 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-6xl p-6 space-y-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <h1 className="font-headline text-4xl font-bold tracking-tight text-slate-900">Work Artifacts</h1>
          <p className="text-muted-foreground text-sm">Organized groupings of your strategic contributions.</p>
        </div>
        <Button asChild className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 font-bold">
          <Link href="/projects/new">
            Create Artifact
          </Link>
        </Button>
      </header>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search by name, tools, or context..." 
          className="pl-10 bg-white border-slate-200 h-12 rounded-xl focus:ring-primary/50"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {filteredProjects.map((project) => (
          <Link key={project.id} href={`/projects/${project.id}`} className="group block">
            <Card className="glass-card flex flex-col h-full overflow-hidden border-slate-200 group-hover:border-primary/40 group-hover:shadow-xl transition-all duration-300">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <CardTitle className="font-headline text-2xl group-hover:text-primary transition-colors text-slate-900">
                      {project.name}
                    </CardTitle>
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                      <Building2 className="h-3 w-3" /> {project.context}
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                </div>
                <div className="flex flex-col gap-1 mt-3">
                  <div className="flex flex-wrap gap-2">
                    {project.techStack.split(',').slice(0, 3).map(tech => (
                      <Badge key={tech} variant="secondary" className="bg-slate-100 border-slate-200 text-slate-600 text-[10px] font-bold uppercase tracking-wider py-0.5 px-2">
                        {tech.trim()}
                      </Badge>
                    ))}
                    {project.techStack.split(',').length > 3 && (
                      <span className="text-[10px] text-muted-foreground font-bold">+ {project.techStack.split(',').length - 3} more</span>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-6">
                <div className="flex items-center gap-2 text-sm text-accent">
                  <div className="p-1.5 bg-accent/10 rounded-md">
                    <History className="h-3.5 w-3.5" />
                  </div>
                  <span className="font-bold tracking-tight text-accent">{getLogCount(project.id)} journal entries</span>
                </div>

                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Context & Challenge</h4>
                  <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed italic">
                    {project.problemSolved || "No artifact context provided yet."}
                  </p>
                </div>
              </CardContent>
              <CardFooter className="bg-slate-50 p-4 flex justify-between items-center border-t border-slate-100">
                <div className="flex gap-4">
                  {project.githubUrl && <ExternalLink className="h-3.5 w-3.5 text-slate-400" />}
                  {project.liveUrl && <Globe className="h-3.5 w-3.5 text-slate-400" />}
                </div>
                <span className="text-[10px] text-primary font-bold uppercase tracking-widest">
                  Manage Details
                </span>
              </CardFooter>
            </Card>
          </Link>
        ))}

        {filteredProjects.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-200 text-center">
            <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center mb-6">
              <Briefcase className="h-8 w-8 text-slate-300" />
            </div>
            <h3 className="font-headline text-xl font-bold text-slate-900">
              {searchQuery ? "No matching artifacts" : "No Artifacts Yet"}
            </h3>
            <p className="text-muted-foreground mt-2 max-w-xs leading-relaxed text-sm">
              {searchQuery ? "Try a different search term." : "Start by creating an artifact to group your journal entries into a professional narrative."}
            </p>
            {!searchQuery && (
              <Button asChild className="mt-8 bg-primary font-bold">
                <Link href="/projects/new">Create Your First Artifact</Link>
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
