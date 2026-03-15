"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Briefcase, History, Wand2, ChevronRight, Loader2, Sparkles, Info } from "lucide-react"
import Link from "next/link"
import { getLogs, getProjects } from "@/lib/store"
import { WorkLog, Project } from "@/lib/types"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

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
    <div className="container mx-auto max-w-6xl p-4 md:p-6 space-y-8 md:space-y-12">
      <header className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between py-6 md:py-8 border-b border-slate-200">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-500" />
            <span className="text-xs font-black uppercase tracking-[0.3em] text-indigo-500/60">Professional Hub</span>
          </div>
          <h1 className="font-headline text-3xl md:text-4xl font-black tracking-tighter text-slate-900">Resolyn Dashboard</h1>
          <p className="text-slate-500 text-sm italic">Capture the small updates that build a professional legacy.</p>
        </div>
        <div className="flex flex-wrap gap-2 md:gap-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button asChild variant="outline" className="flex-1 md:flex-none border-slate-200 hover:bg-slate-50">
                <Link href="/logs">
                  <Plus className="mr-2 h-4 w-4 text-indigo-500" /> Add Log
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Capture a small update or daily win to prevent "Professional Amnesia".</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button asChild className="flex-1 md:flex-none brand-gradient hover:opacity-90 text-white font-bold shadow-lg shadow-indigo-500/20">
                <Link href="/generator">
                  <Wand2 className="mr-2 h-4 w-4" /> Generate CV
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Turn your history into a tailored resume for a specific job description.</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </header>

      {loading ? (
        <div className="flex justify-center p-20">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        </div>
      ) : (
        <div className="grid gap-8 md:gap-12">
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="font-headline text-xl md:text-2xl font-black tracking-tight flex items-center gap-2">
                  <History className="h-5 w-5 text-slate-400" />
                  Recent Work Logs
                </h2>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-4 w-4 text-slate-300 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>Your professional journal. Tiny daily updates here provide the "high-signal" context AI needs to build your CV.</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Button asChild variant="link" className="text-indigo-600 font-bold hover:text-indigo-500">
                <Link href="/logs" className="flex items-center gap-1 text-sm">
                  View All <ChevronRight className="h-3 w-3" />
                </Link>
              </Button>
            </div>
            
            <Card className="glass-card overflow-hidden">
              <CardContent className="p-0">
                {logs.length > 0 ? (
                  <ul className="divide-y divide-slate-100">
                    {logs.slice(0, 5).map((log) => (
                      <li key={log.id} className="p-4 md:p-6 flex items-start gap-3 md:gap-4 group hover:bg-slate-50/80 transition-colors">
                        <div className="mt-1.5 h-2 w-2 rounded-full brand-gradient shrink-0" />
                        <div className="flex-1 space-y-1">
                          <p className="text-sm md:text-md leading-relaxed text-slate-700 font-medium">{log.content}</p>
                          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                            {new Date(log.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="p-16 text-center space-y-6">
                    <div className="mx-auto w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                      <History className="h-8 w-8 text-slate-200" />
                    </div>
                    <p className="text-slate-400 font-medium italic">Your professional journal is empty. Start today.</p>
                    <Button asChild variant="secondary" className="bg-slate-100 font-bold">
                      <Link href="/logs">Log your first task</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          <section className="space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="font-headline text-xl md:text-2xl font-black tracking-tight flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-slate-400" />
                  Strategic Projects
                </h2>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-4 w-4 text-slate-300 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>Cohesive professional work units. The AI helps group your scattered logs into these high-fidelity "Artifacts".</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Button asChild variant="link" className="text-indigo-600 font-bold hover:text-indigo-500">
                <Link href="/projects" className="flex items-center gap-1 text-sm">
                  Manage <ChevronRight className="h-3 w-3" />
                </Link>
              </Button>
            </div>

            <div className="grid gap-4 md:gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {projects.length > 0 ? (
                projects.slice(0, 4).map((project) => (
                  <Link key={project.id} href={`/projects/${project.id}`}>
                    <Card className="glass-card h-full hover:border-indigo-200 transition-all group hover:shadow-xl hover:shadow-indigo-500/5">
                      <CardHeader className="p-4 md:p-6 pb-2">
                        <CardTitle className="text-md md:text-lg font-bold truncate group-hover:text-indigo-600 transition-colors">
                          {project.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-4 md:p-6 pt-0">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-4 truncate">
                          {project.techStack || "No stack specified"}
                        </p>
                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full brand-gradient w-2/3 opacity-40" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))
              ) : (
                <Card className="col-span-full glass-card border-dashed p-8 md:p-16 flex flex-col items-center justify-center text-center space-y-6">
                  <Briefcase className="h-12 w-12 text-slate-200" />
                  <div className="space-y-2">
                    <p className="text-lg font-bold text-slate-900">No projects architected yet</p>
                    <p className="text-sm text-slate-500">The AI can help you group work logs into professional projects.</p>
                  </div>
                  <Button asChild variant="outline" className="border-indigo-200 text-indigo-600 font-bold">
                    <Link href="/logs">Analyze History</Link>
                  </Button>
                </Card>
              )}
              
              <Link href="/projects/new">
                <Card className="h-full border-dashed border-slate-300 bg-transparent hover:bg-slate-50 transition-all flex flex-col items-center justify-center p-6 md:p-8 min-h-[140px] md:min-h-[160px] group">
                  <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center mb-3 group-hover:brand-gradient transition-all">
                    <Plus className="h-6 w-6 text-slate-400 group-hover:text-white transition-colors" />
                  </div>
                  <span className="text-xs md:sm font-bold text-slate-400 group-hover:text-slate-600">New Project</span>
                </Card>
              </Link>
            </div>
          </section>
        </div>
      )}

      <footer className="pt-12 md:pt-24 pb-8 text-center">
        <p className="text-[10px] text-slate-400 font-black tracking-[0.5em] uppercase">
          Build A Legacy • One Log At A Time
        </p>
      </footer>
    </div>
  )
}
