
"use client"

import { useState, useEffect } from "react"
import { getProjects } from "@/lib/store"
import { Project } from "@/lib/types"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Briefcase, ChevronRight, Sparkles } from "lucide-react"
import Link from "next/link"

export default function TimelinePage() {
  const [groupedProjects, setGroupedProjects] = useState<Record<string, Project[]>>({})

  useEffect(() => {
    const projects = getProjects()
    // Sort projects by date descending
    const sorted = [...projects].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )

    // Group by year
    const groups: Record<string, Project[]> = {}
    sorted.forEach(project => {
      const date = new Date(project.createdAt)
      const year = date.getFullYear().toString()
      if (!groups[year]) groups[year] = []
      groups[year].push(project)
    })
    setGroupedProjects(groups)
  }, [])

  const years = Object.keys(groupedProjects).sort((a, b) => b.localeCompare(a))

  return (
    <div className="container mx-auto max-w-4xl p-6 space-y-12">
      <header className="flex justify-between items-end border-b border-white/5 pb-8">
        <div className="space-y-2">
          <h1 className="font-headline text-5xl font-bold tracking-tighter">Timeline</h1>
          <p className="text-muted-foreground text-lg">Your professional legacy, mapped chronologically.</p>
        </div>
        <div className="hidden md:flex flex-col items-end gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-primary/50">
          <Sparkles className="h-4 w-4 mb-1" />
          <span>Architecture Visualization</span>
        </div>
      </header>

      <div className="relative">
        {years.length > 0 ? (
          years.map((year) => (
            <div key={year} className="mb-16">
              {/* Year Header */}
              <div className="flex items-center gap-6 mb-10">
                <div className="relative">
                  <div className="bg-primary text-primary-foreground px-6 py-2 rounded-xl font-headline font-black text-2xl shadow-[0_0_20px_rgba(96,64,191,0.3)] border border-white/10">
                    {year}
                  </div>
                </div>
                <div className="h-px flex-1 bg-gradient-to-r from-primary/30 via-white/5 to-transparent" />
              </div>

              {/* Projects List */}
              <div className="space-y-8 ml-6 md:ml-10 border-l-2 border-dashed border-primary/20 pl-10 md:pl-16">
                {groupedProjects[year].map((project) => (
                  <div key={project.id} className="relative group">
                    {/* Node Dot */}
                    <div className="absolute -left-[51px] md:-left-[75px] top-8 h-4 w-4 rounded-full bg-background border-4 border-primary group-hover:scale-150 group-hover:shadow-[0_0_15px_rgba(96,64,191,0.6)] transition-all duration-300" />
                    
                    {/* Month Label (Hidden on small screens) */}
                    <div className="absolute -left-[140px] top-7 hidden lg:block text-right w-24">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                        {new Date(project.createdAt).toLocaleDateString(undefined, { month: 'short' })}
                      </span>
                    </div>

                    <Link href={`/projects/${project.id}`}>
                      <Card className="glass-card hover:bg-white/5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 group/card border-white/5">
                        <CardContent className="p-8">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="space-y-4 flex-1">
                              <div className="space-y-1">
                                <div className="flex items-center gap-3">
                                  <h3 className="font-headline text-2xl font-bold group-hover/card:text-primary transition-colors tracking-tight">
                                    {project.name}
                                  </h3>
                                  <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 text-[10px] font-bold uppercase py-0.5">
                                    {project.role}
                                  </Badge>
                                </div>
                                <p className="text-muted-foreground text-sm line-clamp-2 leading-relaxed italic font-medium">
                                  {project.achievements[0] || "Leading the development of high-impact professional solutions."}
                                </p>
                              </div>

                              <div className="flex flex-wrap gap-2">
                                {project.techStack.split(',').slice(0, 5).map(tech => (
                                  <span key={tech} className="text-[9px] font-bold text-accent uppercase tracking-widest px-2 py-1 bg-accent/5 rounded border border-accent/10">
                                    {tech.trim()}
                                  </span>
                                ))}
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-center h-12 w-12 rounded-full bg-white/5 border border-white/5 group-hover/card:border-primary/20 group-hover/card:bg-primary/5 transition-all">
                              <ChevronRight className="h-5 w-5 text-muted-foreground group-hover/card:text-primary" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-32 text-center bg-white/5 rounded-[2rem] border-2 border-dashed border-white/5">
            <div className="p-6 rounded-full bg-white/5 mb-6">
              <Calendar className="h-12 w-12 text-muted-foreground/30" />
            </div>
            <h3 className="font-headline text-2xl font-bold">Timeline Empty</h3>
            <p className="text-muted-foreground mt-2 max-w-xs mx-auto leading-relaxed">
              Your professional journey is just beginning. Add projects to visualize your growth over time.
            </p>
            <Button asChild className="mt-8 bg-primary" size="lg">
              <Link href="/projects/new">Add Your First Project</Link>
            </Button>
          </div>
        )}
      </div>

      <footer className="pt-20 text-center opacity-30">
        <div className="h-px w-24 bg-primary mx-auto mb-4" />
        <p className="text-[10px] font-bold uppercase tracking-[0.4em]">Chronological Record Verified</p>
      </footer>
    </div>
  )
}
