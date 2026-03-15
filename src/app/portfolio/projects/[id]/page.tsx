"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { getProjects } from "@/lib/store"
import { Project } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  ChevronLeft, 
  Github, 
  Globe, 
  Loader2, 
  ArrowRight, 
  Wrench, 
  ExternalLink,
  PlayCircle,
  FileText
} from "lucide-react"
import Link from "next/link"

export default function CaseStudyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const allProjects = await getProjects()
        const foundProject = allProjects.find(p => p.id === id)
        setProject(foundProject || null)
      } catch (error) {
        console.error("Failed to load project detail", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!project) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center space-y-4 p-8 bg-white rounded-2xl shadow-sm border border-slate-200">
        <p className="text-slate-500 font-medium">Artifact not found.</p>
        <Button asChild variant="outline" className="font-bold">
          <Link href="/portfolio">Back to Portfolio</Link>
        </Button>
      </div>
    </div>
  )

  const getLinkIcon = (label: string) => {
    const l = label.toLowerCase()
    if (l.includes('github') || l.includes('source')) return <Github className="mr-2 h-4 w-4" />
    if (l.includes('video') || l.includes('demo')) return <PlayCircle className="mr-2 h-4 w-4" />
    if (l.includes('case study') || l.includes('article')) return <FileText className="mr-2 h-4 w-4" />
    return <Globe className="mr-2 h-4 w-4" />
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-body">
      <div className="container mx-auto max-w-4xl px-6 py-12 md:py-24 space-y-16">
        <nav>
          <Button asChild variant="ghost" size="sm" className="text-slate-500 hover:text-primary font-bold">
            <Link href="/portfolio">
              <ChevronLeft className="mr-2 h-4 w-4" /> Back to Portfolio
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
            <h1 className="text-5xl md:text-7xl font-headline font-black tracking-tighter text-slate-900">
              {project.name}
            </h1>
            <p className="text-xl text-slate-500 font-medium">
              Role: {project.role}
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            {project.links && project.links.map((link, idx) => (
              <Button key={idx} asChild variant={idx === 0 ? "default" : "outline"} className={cn("font-bold", idx === 0 && "bg-primary text-white shadow-lg shadow-primary/20")}>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {getLinkIcon(link.label)} {link.label}
                </a>
              </Button>
            ))}
          </div>
        </header>

        <div className="grid gap-16 md:grid-cols-3">
          <div className="md:col-span-2 space-y-16">
            <section className="space-y-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-primary">The Strategic Challenge</h2>
              <p className="text-xl md:text-2xl font-medium leading-relaxed text-slate-800">
                {project.problemSolved || "Identifying core professional challenges to deliver value."}
              </p>
            </section>

            <section className="space-y-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-accent">The Solution</h2>
              <p className="text-xl md:text-2xl font-medium leading-relaxed text-slate-800">
                {project.solution || "Implementing a robust strategy focused on scalability and impact."}
              </p>
            </section>

            <section className="space-y-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-slate-400">The Outcome</h2>
              <div className="space-y-6">
                {project.achievements.length > 0 ? (
                  project.achievements.map((achievement, i) => (
                    <div key={i} className="flex gap-4 items-start group">
                      <div className="mt-2 shrink-0 h-1.5 w-1.5 rounded-full bg-primary" />
                      <p className="text-lg leading-relaxed text-slate-600 group-hover:text-slate-900 transition-colors">
                        {achievement}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-lg text-slate-400 italic">Successful artifact completion with delivered requirements.</p>
                )}
              </div>
            </section>
          </div>

          <aside className="space-y-8">
            <Card className="glass-card border-slate-200 bg-white sticky top-8 shadow-sm">
              <CardContent className="p-6 space-y-6">
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Tools & Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {project.techStack.split(',').map(tech => (
                      <span key={tech} className="text-xs font-medium text-slate-700 px-2 py-1 bg-slate-50 rounded border border-slate-100">
                        {tech.trim()}
                      </span>
                    ))}
                  </div>
                </div>

                {project.client && (
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Client/Employer</h4>
                    <p className="text-sm font-semibold text-slate-900">{project.client}</p>
                  </div>
                )}

                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Timeline</h4>
                  <p className="text-sm font-semibold text-slate-900">
                    {new Date(project.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                  </p>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>

        <footer className="pt-24 border-t border-slate-200 text-center">
          <p className="text-sm text-slate-500 font-medium">
            Ready to explore more artifacts?
          </p>
          <Button asChild variant="link" className="mt-2 text-primary font-bold">
            <Link href="/portfolio">View Gallery <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </footer>
      </div>
    </div>
  )
}
