"use client"

import { useState, useEffect } from "react"
import { getProjects, getProfile } from "@/lib/store"
import { Project, UserProfile } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Github, Globe, ExternalLink, ArrowRight, Sparkles, Loader2, Wrench, PlayCircle, FileText } from "lucide-react"
import Link from "next/link"

export default function PortfolioPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      const [fetchedProjects, fetchedProfile] = await Promise.all([
        getProjects(),
        getProfile()
      ])
      setProjects(fetchedProjects)
      setProfile(fetchedProfile)
      setLoading(false)
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const getLinkIcon = (label: string) => {
    const l = label.toLowerCase()
    if (l.includes('github') || l.includes('source')) return <Github className="h-4 w-4" />
    if (l.includes('video') || l.includes('demo')) return <PlayCircle className="h-4 w-4" />
    if (l.includes('case study') || l.includes('article')) return <FileText className="h-4 w-4" />
    return <Globe className="h-4 w-4" />
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30 font-body">
      <div className="container mx-auto max-w-5xl px-6 py-20 space-y-24">
        {/* Header Section */}
        <header className="space-y-6 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest">
            <Sparkles className="h-3 w-3" /> Professional Portfolio
          </div>
          <div className="space-y-2">
            <h1 className="text-6xl md:text-7xl font-headline font-black tracking-tighter">
              {profile?.name || "Professional Profile"}
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground font-medium tracking-tight">
              {profile?.title || "Product Builder"}
            </p>
          </div>
          <p className="max-w-2xl text-muted-foreground leading-relaxed text-lg">
            {profile?.summary || "Specializing in high-performance solutions and professional excellence."}
          </p>
        </header>

        {/* Projects Section */}
        <section className="space-y-12">
          <div className="flex items-center justify-between border-b border-white/5 pb-6">
            <h2 className="text-3xl font-headline font-bold">Featured Artifacts</h2>
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground/50">
              {projects.length} Case Studies
            </div>
          </div>

          <div className="grid gap-12">
            {projects.length > 0 ? (
              projects.map((project) => (
                <div key={project.id} className="group relative grid md:grid-cols-2 gap-10 items-start">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2 mb-2">
                        {project.techStack.split(',').map(tech => (
                          <Badge key={tech} variant="secondary" className="bg-white/5 border-white/10 text-[10px] font-bold uppercase tracking-widest py-0.5 px-2">
                            <Wrench className="h-3 w-3 mr-1 inline-block opacity-50" /> {tech.trim()}
                          </Badge>
                        ))}
                      </div>
                      <h3 className="text-4xl font-headline font-bold group-hover:text-primary transition-colors">
                        {project.name}
                      </h3>
                      <p className="text-muted-foreground italic font-medium">
                        {project.role}
                      </p>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-primary">The Challenge</h4>
                      <p className="text-foreground/90 leading-relaxed line-clamp-4">
                        {project.problemSolved || "A technical challenge requiring professional excellence."}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {project.links && project.links.map((link, idx) => (
                        <Button key={idx} asChild variant="outline" size="sm" className="border-white/10 hover:bg-white/5">
                          <a href={link.url} target="_blank" rel="noopener noreferrer">
                            {getLinkIcon(link.label)}
                            <span className="ml-2">{link.label}</span>
                          </a>
                        </Button>
                      ))}
                    </div>
                  </div>

                  <Card className="glass-card bg-white/5 border-white/10 overflow-hidden group-hover:border-primary/30 transition-all">
                    <CardHeader>
                      <CardTitle className="text-lg font-headline">Key Achievements</CardTitle>
                      <CardDescription>Impact-driven results delivered during development</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <ul className="space-y-4">
                        {project.achievements && project.achievements.length > 0 ? (
                          project.achievements.slice(0, 3).map((achievement, i) => (
                            <li key={i} className="flex gap-3 text-sm leading-relaxed text-foreground/80">
                              <div className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                              {achievement}
                            </li>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground italic">AI-generated achievements pending for this artifact.</p>
                        )}
                      </ul>
                      
                      <Button asChild variant="link" className="p-0 text-primary hover:text-primary/80">
                        <Link href={`/portfolio/projects/${project.id}`} className="flex items-center gap-2">
                          View Full Case Study <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              ))
            ) : (
              <div className="py-20 text-center border-2 border-dashed border-white/5 rounded-[2rem]">
                <p className="text-muted-foreground italic">Your portfolio is ready for its first artifact.</p>
                <Button asChild className="mt-6 bg-primary">
                  <Link href="/projects/new">Build an Artifact</Link>
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="pt-20 border-t border-white/5 text-center space-y-4">
          <p className="text-xs text-muted-foreground font-mono tracking-widest uppercase">
            © {new Date().getFullYear()} {profile?.name || "Professional"} • Generated via Resolyn
          </p>
        </footer>
      </div>
    </div>
  )
}
