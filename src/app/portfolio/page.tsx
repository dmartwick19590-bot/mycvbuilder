"use client"

import { useState, useEffect } from "react"
import { getProjects, getProfile, getSkills } from "@/lib/store"
import { Project, UserProfile, Skill } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Github, 
  Globe, 
  ExternalLink, 
  ArrowRight, 
  Sparkles, 
  Loader2, 
  Zap, 
  Target,
  Cpu,
  Rocket,
  Briefcase,
  Link as LinkIcon,
  Activity,
  ShieldCheck,
  Mail,
  BarChart3
} from "lucide-react"
import Link from "next/link"

export default function PortfolioPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const fetchData = async () => {
      setLoading(true)
      const [fetchedProjects, fetchedProfile, fetchedSkills] = await Promise.all([
        getProjects(),
        getProfile(),
        getSkills()
      ])
      setProjects(fetchedProjects)
      setProfile(fetchedProfile)
      setSkills(fetchedSkills)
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
    return <Globe className="h-4 w-4" />
  }

  const specializations = skills.length > 0 
    ? skills.filter(s => s.level === 'Expert').map(s => s.name).slice(0, 5)
    : ['AI Systems', 'Data Analytics', 'Growth Engineering', 'Automation', 'Community Systems'];

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-slate-900 selection:bg-primary/30 font-body">
      <div className="container mx-auto max-w-5xl px-6 py-20 space-y-24">
        {/* HERO SECTION - PERSUASIVE UPGRADE */}
        <header className="space-y-12 text-center md:text-left">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.2em]">
              <Sparkles className="h-3 w-3" /> Professional Portfolio
            </div>
            
            <div className="space-y-4">
              <h1 className="text-6xl md:text-8xl font-headline font-black tracking-tighter leading-[0.9] text-slate-950">
                {profile?.name || "Shina Emmanuel Akeredolu"}
              </h1>
              <div className="space-y-6">
                <div className="space-y-2">
                  <p className="text-2xl md:text-3xl font-black bg-gradient-to-r from-[#4F46E5] to-[#06B6D4] bg-clip-text text-transparent uppercase tracking-tight">
                    {profile?.title || "AI Product Builder & Growth Systems Engineer"}
                  </p>
                  <p className="max-w-3xl text-xl md:text-2xl text-slate-500 leading-relaxed font-medium italic">
                    "{profile?.summary || "I design intelligent systems that turn user activity into measurable growth, insights, and career assets."}"
                  </p>
                </div>

                {/* SPECIALIZATION TAGS */}
                <div className="space-y-4 pt-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Core Specializations</p>
                  <div className="flex flex-wrap gap-2.5 justify-center md:justify-start">
                    {specializations.map((tag) => (
                      <Badge 
                        key={tag} 
                        className="bg-white border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-widest px-4 py-2 rounded-xl shadow-sm hover:border-primary/30 hover:bg-primary/5 transition-all cursor-default"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CAREER IMPACT SNAPSHOT (POWER MOVE) */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 rounded-xl"><BarChart3 className="h-5 w-5 text-indigo-600" /></div>
              <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">📊 Career Impact Snapshot</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="flex flex-col gap-3 p-6 rounded-[2rem] bg-white border border-slate-100 shadow-xl shadow-slate-200/20 group hover:border-primary/30 transition-all duration-500">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                  <Cpu className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-black text-slate-900 leading-tight">5+ production systems built</p>
                  <p className="text-[9px] font-bold uppercase text-slate-400 tracking-widest">End-to-end delivery</p>
                </div>
              </div>

              <div className="flex flex-col gap-3 p-6 rounded-[2rem] bg-white border border-slate-100 shadow-xl shadow-slate-200/20 group hover:border-indigo-500/30 transition-all duration-500">
                <div className="h-10 w-10 rounded-xl bg-indigo-50/10 flex items-center justify-center text-indigo-500 group-hover:scale-110 transition-transform">
                  <Zap className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-black text-slate-900 leading-tight">90% reduction in data time</p>
                  <p className="text-[9px] font-bold uppercase text-slate-400 tracking-widest">Performance optimized</p>
                </div>
              </div>

              <div className="flex flex-col gap-3 p-6 rounded-[2rem] bg-white border border-slate-100 shadow-xl shadow-slate-200/20 group hover:border-cyan-500/30 transition-all duration-500">
                <div className="h-10 w-10 rounded-xl bg-cyan-50/10 flex items-center justify-center text-cyan-500 group-hover:scale-110 transition-transform">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-black text-slate-900 leading-tight">100% critical system stability</p>
                  <p className="text-[9px] font-bold uppercase text-slate-400 tracking-widest">Fault-tolerant arch</p>
                </div>
              </div>

              <div className="flex flex-col gap-3 p-6 rounded-[2rem] bg-white border border-slate-100 shadow-xl shadow-slate-200/20 group hover:border-primary/30 transition-all duration-500">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                  <Activity className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-black text-slate-900 leading-tight">AI automation deployed</p>
                  <p className="text-[9px] font-bold uppercase text-slate-400 tracking-widest">Cross-domain agentic</p>
                </div>
              </div>
            </div>
          </section>
        </header>

        {/* CAREER NARRATIVE SECTION */}
        <section className="py-16 border-y border-slate-100 bg-slate-50/30 -mx-6 px-6 md:mx-0 md:rounded-[3rem] md:px-12 space-y-10 animate-in fade-in duration-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl"><LinkIcon className="h-5 w-5 text-primary" /></div>
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">Career Story</h2>
          </div>
          
          <div className="max-w-3xl space-y-8">
            <h3 className="text-4xl md:text-5xl font-headline font-black tracking-tight text-slate-900 leading-[1.1]">
              My work focuses on one core idea: <span className="brand-text-gradient">turning complexity into actionable insight.</span>
            </h3>
            <div className="space-y-6 text-xl md:text-2xl text-slate-600 font-medium leading-relaxed">
              <p>
                I specialize in <span className="text-slate-900 font-bold">turning raw data and user behavior into intelligent systems</span> that drive growth and decision-making.
              </p>
              <p className="text-lg text-slate-500 italic border-l-4 border-primary/20 pl-6 py-2">
                From building analytics engines (DashSpark) to community intelligence systems (Community Clarity) and career AI platforms (Resolyn), I design systems that transform scattered activity into measurable professional value.
              </p>
            </div>
          </div>
        </section>

        {/* PROJECTS SECTION - OUTCOME FIRST */}
        <section id="artifacts" className="space-y-12 pt-12">
          <div className="flex items-center justify-between border-b border-slate-100 pb-8">
            <div className="flex items-center gap-3">
              <div className="h-1 w-12 bg-primary rounded-full" />
              <h2 className="text-3xl font-headline font-black uppercase tracking-tight">Featured Artifacts</h2>
            </div>
            <div className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300">
              {projects.length} Strategic Case Studies
            </div>
          </div>

          <div className="grid gap-24">
            {projects.length > 0 ? (
              projects.map((project) => {
                // ACHIEVEMENT FALLBACK LOGIC
                const displayAchievements = project.achievements.length > 0 
                  ? project.achievements 
                  : project.impactResults 
                    ? project.impactResults.split('\n').map(l => l.trim()).filter(l => l.length > 0).map(l => l.replace(/^[•\-\*\s]+/, ''))
                    : [project.description];

                const mainOutcome = project.impactResults 
                  ? project.impactResults.split('\n')[0].replace(/^[•\-\*\s]+/, '') 
                  : "Delivered high-impact professional value.";

                // ROLE CONTEXT CLARITY LOGIC
                const roles = project.role.split(',').map(r => r.trim());
                const primaryRole = roles[0];
                const secondaryRoles = roles.slice(1);

                return (
                  <div key={project.id} className="group relative grid md:grid-cols-2 gap-12 lg:gap-20 items-start">
                    <div className="space-y-8">
                      {/* VISUAL PROOF PREVIEW */}
                      {project.media && project.media.length > 0 && (
                        <Link href={`/portfolio/projects/${project.id}`}>
                          <div className="relative aspect-video rounded-[2.5rem] overflow-hidden border border-slate-100 bg-slate-50 shadow-2xl shadow-slate-200/30 group/preview transition-all duration-500 hover:ring-4 hover:ring-primary/10">
                            <img 
                              src={project.media[0].url} 
                              alt={project.media[0].label || project.name}
                              className="w-full h-full object-cover transition-transform duration-700 group-hover/preview:scale-105"
                            />
                            <div className="absolute top-6 left-6 flex gap-2">
                              <Badge className="bg-indigo-600 text-white border-none text-[8px] font-black uppercase px-3 py-1 shadow-lg ring-4 ring-indigo-600/20">
                                Visual Proof
                              </Badge>
                            </div>
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover/preview:opacity-100 transition-opacity duration-500" />
                            <div className="absolute bottom-6 right-6 translate-y-4 opacity-0 group-hover/preview:translate-y-0 group-hover/preview:opacity-100 transition-all duration-500">
                              <Badge className="bg-white text-slate-900 border-none text-[9px] font-black uppercase px-4 py-1.5 shadow-xl">
                                View Evidence Gallery
                              </Badge>
                            </div>
                          </div>
                        </Link>
                      )}

                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-2 mb-2">
                          {project.techStack.split(',').map(tech => (
                            <Badge key={tech} variant="secondary" className="bg-slate-50 border-slate-200 text-slate-600 text-[9px] font-black uppercase tracking-widest py-1 px-3 rounded-lg">
                              {tech.trim()}
                            </Badge>
                          ))}
                        </div>
                        <h3 className="text-5xl font-headline font-black tracking-tighter group-hover:text-primary transition-colors leading-none uppercase">
                          {project.name}
                        </h3>
                        
                        {/* ROLE CONTEXT CLARITY DISPLAY */}
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm text-slate-400 font-bold uppercase tracking-widest">
                            <Briefcase className="h-3.5 w-3.5" /> 
                            <span>Primary Role: <span className="text-slate-900">{primaryRole}</span></span>
                            <span className="opacity-20 mx-1">|</span>
                            <Badge variant="outline" className="border-slate-200 text-[9px] font-black">{project.context}</Badge>
                          </div>
                          {secondaryRoles.length > 0 && (
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest pl-5">
                              Secondary: {secondaryRoles.join(', ')}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* 1-LINE OUTCOME (SCAN-FIRST ANCHOR) */}
                      <div className="p-6 rounded-2xl bg-primary/5 border-l-4 border-l-primary space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Strategic Outcome</p>
                        <p className="text-xl font-bold text-slate-900 leading-tight">
                          {mainOutcome}
                        </p>
                      </div>

                      {/* REDUCED TEXT DENSITY (PROGRESSIVE DISCLOSURE) */}
                      <div className="space-y-4">
                        <p className="text-slate-500 leading-relaxed text-md font-medium line-clamp-2 italic">
                          {project.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-3 pt-4">
                        {project.links && project.links.slice(0, 2).map((link, idx) => (
                          <Button key={idx} asChild variant="outline" size="sm" className="rounded-xl border-slate-200 hover:border-primary hover:text-primary transition-all font-bold h-10 px-5">
                            <a href={link.url} target="_blank" rel="noopener noreferrer">
                              {getLinkIcon(link.label)}
                              <span className="ml-2 uppercase text-[10px] tracking-widest">{link.label}</span>
                            </a>
                          </Button>
                        ))}
                        <Button asChild className="brand-gradient text-white font-black uppercase text-[10px] tracking-widest h-10 px-6 rounded-xl shadow-lg shadow-indigo-500/20">
                          <Link href={`/portfolio/projects/${project.id}`} className="flex items-center gap-2">
                            View Case Study <ArrowRight className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </div>

                    {/* IMPACT PILLAR */}
                    <Card className="rounded-[3rem] bg-white border-slate-100 shadow-2xl shadow-slate-200/40 overflow-hidden ring-1 ring-slate-100 group-hover:border-primary/20 transition-all duration-500 relative">
                      <div className="absolute top-0 right-0 p-8 opacity-10">
                        <Rocket className="h-24 w-24 text-primary" />
                      </div>
                      <CardHeader className="p-10 pb-4">
                        <CardTitle className="text-2xl font-headline font-black uppercase tracking-tight flex items-center gap-3 text-slate-950">
                          <Rocket className="h-6 w-6 text-primary" /> 🚀 Impact
                        </CardTitle>
                        <CardDescription className="text-xs font-bold text-slate-400 uppercase tracking-widest">Outcome-driven results & proof</CardDescription>
                      </CardHeader>
                      <CardContent className="p-10 pt-4 space-y-10">
                        <ul className="space-y-8">
                          {displayAchievements.slice(0, 4).map((achievement, i) => (
                            <li key={i} className="flex gap-5 text-[15px] leading-relaxed text-slate-800 font-bold group/item">
                              <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary group-hover/item:scale-125 transition-transform" />
                              <span className="break-words">{achievement}</span>
                            </li>
                          ))}
                        </ul>
                        
                        <div className="pt-8 border-t border-slate-50 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-300">
                            <Activity className="h-3.5 w-3.5" /> Verified Outcome
                          </div>
                          <Badge className="bg-primary/5 text-primary border-primary/10 text-[9px] font-black uppercase">Artifact secured</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                );
              })
            ) : (
              <div className="py-32 text-center border-2 border-dashed border-slate-100 rounded-[3rem] bg-slate-50/50">
                <Briefcase className="h-12 w-12 text-slate-200 mx-auto mb-6" />
                <p className="text-slate-400 font-bold uppercase tracking-widest">Your portfolio is ready for its first artifact.</p>
                <Button asChild className="mt-8 brand-gradient text-white font-black uppercase tracking-widest px-8 h-12 rounded-2xl shadow-xl shadow-indigo-500/20">
                  <Link href="/projects/new">Build an Artifact</Link>
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* CALL TO ACTION SECTION */}
        <section className="py-24 text-center space-y-12 border-t border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <div className="space-y-4">
            <h2 className="text-4xl md:text-6xl font-headline font-black tracking-tight text-slate-900 leading-tight">
              Let’s build something <br className="hidden md:block" /> <span className="brand-text-gradient">impactful together.</span>
            </h2>
            <p className="text-slate-500 font-medium text-lg">Currently open to strategic partnerships and high-impact engineering roles.</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Button asChild size="lg" className="w-full sm:w-auto brand-gradient text-white font-black uppercase tracking-widest px-10 h-16 rounded-[1.5rem] shadow-2xl shadow-indigo-500/30 group">
              <a href={`mailto:${profile?.email || ''}`} className="flex items-center gap-3">
                <Mail className="h-5 w-5" /> Contact Me <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </a>
            </Button>
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto border-slate-200 font-black uppercase tracking-widest px-10 h-16 rounded-[1.5rem] hover:bg-slate-50">
              <a href="#artifacts">View Case Studies</a>
            </Button>
            <Button asChild variant="ghost" size="lg" className="w-full sm:w-auto text-slate-400 font-black uppercase tracking-widest px-10 h-16 rounded-[1.5rem] hover:bg-slate-100">
              <Link href="/generator">Download CV</Link>
            </Button>
          </div>
        </section>

        <footer className="pt-20 border-t border-slate-100 text-center space-y-6 opacity-50">
          <div className="flex justify-center gap-8 text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">
            <span>Verified Record</span>
            <span>Career Assets Secured</span>
          </div>
          <p className="text-[9px] text-slate-400 font-mono tracking-widest uppercase">
            © {mounted ? new Date().getFullYear() : '...'} {profile?.name || "Professional"} • ARCHITECTED VIA RESOLYN
          </p>
        </footer>
      </div>
    </div>
  )
}
