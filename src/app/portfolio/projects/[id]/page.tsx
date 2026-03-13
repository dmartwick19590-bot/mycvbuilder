"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { getProjects } from "@/lib/store"
import { Project } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, Github, Globe, Cpu, CheckCircle2, ArrowRight, Briefcase } from "lucide-react"
import Link from "next/link"

export default function CaseStudyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [project, setProject] = useState<Project | null>(null)

  useEffect(() => {
    const allProjects = getProjects()
    const foundProject = allProjects.find(p => p.id === id)
    setProject(foundProject || null)
  }, [id])

  if (!project) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-4">
        <p className="text-muted-foreground">Project not found.</p>
        <Button asChild variant="outline">
          <Link href="/portfolio">Back to Portfolio</Link>
        </Button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background text-foreground font-body">
      <div className="container mx-auto max-w-4xl px-6 py-12 md:py-24 space-y-16">
        <nav>
          <Button asChild variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
            <Link href="/portfolio">
              <ChevronLeft className="mr-2 h-4 w-4" /> Portfolio
            </Link>
          </Button>
        </nav>

        <header className="space-y-8">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {project.techStack.split(',').map(tech => (
                <Badge key={tech} variant="secondary" className="bg-primary/10 text-primary border-primary/20 text-[10px] font-bold uppercase tracking-widest py-0.5 px-3">
                  {tech.trim()}
                </Badge>
              ))}
            </div>
            <h1 className="text-5xl md:text-7xl font-headline font-black tracking-tighter">
              {project.name}
            </h1>
            <p className="text-xl text-muted-foreground font-medium">
              Role: {project.role}
            </p>
          </div>

          <div className="flex gap-4">
            {project.githubUrl && (
              <Button asChild variant="outline" className="border-white/10">
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                  <Github className="mr-2 h-4 w-4" /> Github
                </a>
              </Button>
            )}
            {project.liveUrl && (
              <Button asChild className="bg-primary hover:bg-primary/90">
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  <Globe className="mr-2 h-4 w-4" /> Live Site
                </a>
              </Button>
            )}
          </div>
        </header>

        <div className="grid gap-16 md:grid-cols-3">
          <div className="md:col-span-2 space-y-16">
            <section className="space-y-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-primary">The Problem</h2>
              <p className="text-xl md:text-2xl font-medium leading-relaxed text-foreground/90">
                {project.problemSolved || "Identifying core technical challenges to deliver value."}
              </p>
            </section>

            <section className="space-y-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-accent">The Solution</h2>
              <p className="text-xl md:text-2xl font-medium leading-relaxed text-foreground/90">
                {project.solution || "Implementing a robust architecture focused on scalability and performance."}
              </p>
            </section>

            <section className="space-y-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground">The Outcome</h2>
              <div className="space-y-6">
                {project.achievements.length > 0 ? (
                  project.achievements.map((achievement, i) => (
                    <div key={i} className="flex gap-4 items-start group">
                      <div className="mt-2 shrink-0 h-1.5 w-1.5 rounded-full bg-primary" />
                      <p className="text-lg leading-relaxed text-muted-foreground group-hover:text-foreground transition-colors">
                        {achievement}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-lg text-muted-foreground italic">Successful project completion with delivered requirements.</p>
                )}
              </div>
            </section>
          </div>

          <aside className="space-y-8">
            <Card className="glass-card border-white/5 bg-white/5 sticky top-8">
              <CardContent className="p-6 space-y-6">
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Technologies</h4>
                  <div className="flex flex-wrap gap-2">
                    {project.techStack.split(',').map(tech => (
                      <span key={tech} className="text-xs font-medium text-foreground px-2 py-1 bg-white/5 rounded">
                        {tech.trim()}
                      </span>
                    ))}
                  </div>
                </div>

                {project.client && (
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Client</h4>
                    <p className="text-sm font-semibold">{project.client}</p>
                  </div>
                )}

                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Date</h4>
                  <p className="text-sm font-semibold">
                    {new Date(project.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                  </p>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>

        <footer className="pt-24 border-t border-white/5 text-center">
          <p className="text-sm text-muted-foreground">
            Ready to build something similar?
          </p>
          <Button asChild variant="link" className="mt-2 text-primary">
            <Link href="/portfolio">View more projects <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </footer>
      </div>
    </div>
  )
}
