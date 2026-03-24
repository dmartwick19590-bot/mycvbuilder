"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { getProjects } from "@/lib/store"
import { Project, ProjectMedia } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  ChevronLeft, 
  Github, 
  Globe, 
  Loader2, 
  ArrowRight, 
  ExternalLink,
  PlayCircle,
  FileText,
  Image as ImageIcon,
  Building2,
  Calendar,
  ShieldCheck,
  Rocket,
  Briefcase
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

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

  const getMediaIcon = (type: string) => {
    switch (type) {
      case 'video': return <PlayCircle className="h-10 w-10 text-white" />;
      case 'document': return <FileText className="h-10 w-10 text-white" />;
      default: return <ImageIcon className="h-10 w-10 text-white" />;
    }
  }

  const displayAchievements = project.achievements.length > 0 
    ? project.achievements 
    : project.impactResults 
      ? project.impactResults.split('\n').map(l => l.trim()).filter(l => l.length > 0).map(l => l.replace(/^[•\-\*\s]+/, ''))
      : [project.description];

  // ROLE CONTEXT CLARITY LOGIC
  const roles = project.role.split(',').map(r => r.trim());
  const primaryRole = roles[0];
  const secondaryRoles = roles.slice(1);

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
              <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5 px-3 py-1 font-bold uppercase text-[10px]">
                {project.context}
              </Badge>
              {project.techStack.split(',').map(tech => (
                <Badge key={tech} variant="secondary" className="bg-primary/10 text-primary border-primary/20 text-[10px] font-bold uppercase tracking-widest py-0.5 px-3">
                  {tech.trim()}
                </Badge>
              ))}
            </div>
            <h1 className="text-5xl md:text-7xl font-headline font-black tracking-tighter text-slate-900 uppercase">
              {project.name}
            </h1>
            
            <div className="space-y-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xl text-slate-900 font-bold uppercase tracking-tight">
                  <Briefcase className="h-5 w-5 text-primary" />
                  Primary Role: <span className="brand-text-gradient">{primaryRole}</span>
                </div>
                {secondaryRoles.length > 0 && (
                  <p className="text-sm text-slate-400 font-black uppercase tracking-widest pl-7">
                    Secondary: {secondaryRoles.join(', ')}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-4 text-xs font-black uppercase text-slate-400 tracking-widest mt-2 pl-7">
                <div className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> {project.startDate} — {project.endDate || 'Present'}</div>
                {project.client && <div className="flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" /> {project.client}</div>}
              </div>
            </div>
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

        {/* Visual Artifact Gallery */}
        {project.media && project.media.length > 0 && (
          <section className="space-y-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400 flex items-center gap-2">
                <ImageIcon className="h-4 w-4" /> Visual Evidence & Artifacts
              </h2>
              <Badge variant="outline" className="text-[10px] font-black text-primary border-primary/20 bg-primary/5 uppercase">
                {project.media.length} Verified Proofs
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.media.map((item, i) => (
                <div key={i} className={cn(
                  "group relative overflow-hidden rounded-[2rem] bg-slate-900 aspect-video shadow-2xl transition-all hover:ring-4 hover:ring-primary/20 cursor-pointer",
                  i === 0 && "md:col-span-2 aspect-[21/9]"
                )}>
                  {item.type === 'image' ? (
                    <img src={item.url} alt={item.label} className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
                      {getMediaIcon(item.type)}
                      <p className="text-xs font-black uppercase text-white/40 tracking-widest">{item.type}</p>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60" />
                  <div className="absolute bottom-6 left-8 right-6">
                    <p className="text-lg font-black text-white uppercase tracking-tight">{item.label || "Proof Artifact"}</p>
                  </div>
                  <div className="absolute top-6 left-8">
                    <Badge className="bg-indigo-600 text-white border-none text-[8px] font-black uppercase px-3 py-1 shadow-lg ring-4 ring-indigo-600/20">
                      <ShieldCheck className="h-3 w-3 mr-1" /> Verified Proof
                    </Badge>
                  </div>
                  <div className="absolute top-6 right-8">
                    <Button variant="outline" size="icon" className="h-10 w-10 rounded-full bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white hover:text-slate-900 transition-all">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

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
                {displayAchievements.map((achievement, i) => (
                  <div key={i} className="flex gap-4 items-start group">
                    <div className="mt-2 shrink-0 h-1.5 w-1.5 rounded-full bg-primary" />
                    <p className="text-lg leading-relaxed text-slate-600 group-hover:text-slate-900 transition-colors">
                      {achievement}
                    </p>
                  </div>
                ))}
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
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Employer / Client</h4>
                    <p className="text-sm font-semibold text-slate-900">{project.client}</p>
                  </div>
                )}

                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Archived On</h4>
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
