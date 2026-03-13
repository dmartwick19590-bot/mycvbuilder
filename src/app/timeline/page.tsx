"use client"

import { useState, useEffect } from "react"
import { getProjects } from "@/lib/store"
import { Project } from "@/lib/types"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "lucide-react"

export default function TimelinePage() {
  const [projects, setProjects] = useState<Project[]>([])

  useEffect(() => {
    // Sort projects by date descending
    const sorted = [...getProjects()].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    setProjects(sorted)
  }, [])

  return (
    <div className="container mx-auto max-w-4xl p-6 space-y-12">
      <header>
        <h1 className="font-headline text-4xl font-bold tracking-tight">Work History</h1>
        <p className="text-muted-foreground">A chronological journey of your professional growth.</p>
      </header>

      <div className="relative space-y-12">
        {/* Central Vertical Line */}
        <div className="absolute left-8 md:left-1/2 top-4 bottom-4 w-px bg-gradient-to-b from-primary via-accent to-transparent" />

        {projects.map((project, index) => (
          <div key={project.id} className={`flex flex-col md:flex-row gap-8 items-start md:items-center relative ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
            {/* Timeline Dot */}
            <div className="absolute left-8 md:left-1/2 -translate-x-1/2 z-10">
              <div className="h-4 w-4 rounded-full bg-background border-2 border-primary shadow-[0_0_10px_rgba(96,64,191,0.5)]" />
            </div>

            {/* Content Side */}
            <div className="w-full md:w-[calc(50%-2rem)] ml-16 md:ml-0">
              <Card className="glass-card overflow-hidden hover:scale-[1.02] transition-transform duration-300">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                    <Calendar className="h-3 w-3" />
                    {new Date(project.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-headline text-xl font-bold">{project.name}</h3>
                    <p className="text-xs text-primary font-semibold uppercase tracking-widest">{project.role}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {project.techStack.split(',').slice(0, 3).map(tech => (
                      <Badge key={tech} variant="secondary" className="text-[9px] bg-white/5 uppercase tracking-tighter">
                        {tech.trim()}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 italic">
                    {project.achievements[0] || "No description available."}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Empty space for the other side on desktop */}
            <div className="hidden md:block md:w-[calc(50%-2rem)]" />
          </div>
        ))}

        {projects.length === 0 && (
          <div className="text-center py-20 opacity-50">
            <p>Your timeline will appear once you define some projects.</p>
          </div>
        )}
      </div>
    </div>
  )
}
