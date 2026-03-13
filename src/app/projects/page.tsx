"use client"

import { useState, useEffect } from "react"
import { getProjects, getLogs } from "@/lib/store"
import { Project, WorkLog } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ArrowRight, Github, ExternalLink, Briefcase, Search, History } from "lucide-react"
import Link from "next/link"

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [logs, setLogs] = useState<WorkLog[]>([])
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    setProjects(getProjects())
    setLogs(getLogs())
  }, [])

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.techStack.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getLogCount = (projectId: string) => {
    return logs.filter(l => l.projectId === projectId).length
  }

  return (
    <div className="container mx-auto max-w-6xl p-6 space-y-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-headline text-4xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground">Organized groupings of your work and achievements.</p>
        </div>
        <Button asChild className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
          <Link href="/projects/new">
            Create Project
          </Link>
        </Button>
      </header>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search projects..." 
          className="pl-10 bg-background/50 border-white/10 h-12 rounded-xl focus:ring-primary/50"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {filteredProjects.map((project) => (
          <Link key={project.id} href={`/projects/${project.id}`} className="group block">
            <Card className="glass-card flex flex-col h-full overflow-hidden border-white/5 group-hover:border-primary/40 group-hover:shadow-2xl group-hover:shadow-primary/5 transition-all duration-300">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <CardTitle className="font-headline text-2xl group-hover:text-primary transition-colors">
                    {project.name}
                  </CardTitle>
                  <ArrowRight className="h-5 w-5 text-muted-foreground opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                </div>
                <div className="flex flex-col gap-1 mt-3">
                  <div className="flex flex-wrap gap-2">
                    {project.techStack.split(',').slice(0, 3).map(tech => (
                      <Badge key={tech} variant="secondary" className="bg-white/5 border-white/10 text-[10px] font-bold uppercase tracking-wider py-0.5 px-2">
                        {tech.trim()}
                      </Badge>
                    ))}
                    {project.techStack.split(',').length > 3 && (
                      <span className="text-[10px] text-muted-foreground font-bold">+ {project.techStack.split(',').length - 3}</span>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-6">
                <div className="flex items-center gap-2 text-sm text-accent">
                  <div className="p-1.5 bg-accent/10 rounded-md">
                    <History className="h-3.5 w-3.5" />
                  </div>
                  <span className="font-bold tracking-tight">{getLogCount(project.id)} work logs</span>
                </div>

                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50">Core Context</h4>
                  <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed italic">
                    {project.problemSolved || "No project context provided yet."}
                  </p>
                </div>
              </CardContent>
              <CardFooter className="bg-white/5 p-4 flex justify-between items-center border-t border-white/5">
                <div className="flex gap-4">
                  {project.githubUrl && <Github className="h-3.5 w-3.5 text-muted-foreground" />}
                  {project.liveUrl && <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />}
                </div>
                <span className="text-[10px] text-primary font-bold uppercase tracking-widest">
                  View Detail
                </span>
              </CardFooter>
            </Card>
          </Link>
        ))}

        {filteredProjects.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-24 bg-white/5 rounded-3xl border-2 border-dashed border-white/10 text-center">
            <div className="h-16 w-16 bg-white/5 rounded-full flex items-center justify-center mb-6">
              <Briefcase className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-headline text-xl font-bold">
              {searchQuery ? "No matching projects" : "No Projects Yet"}
            </h3>
            <p className="text-muted-foreground mt-2 max-w-xs leading-relaxed">
              {searchQuery ? "Try a different search term." : "Start by creating a project to group your daily work logs into a professional narrative."}
            </p>
            {!searchQuery && (
              <Button asChild className="mt-8 bg-primary">
                <Link href="/projects/new">Create Your First Project</Link>
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
