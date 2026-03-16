"use client"

import { useState, useEffect } from "react"
import { getProjects, getWorkExperience } from "@/lib/store"
import { Project, WorkExperience } from "@/lib/types"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Briefcase, ChevronRight, Sparkles, Loader2, Activity, Box } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface TimelineEvent {
  id: string;
  year: string;
  date: string;
  title: string;
  subtitle: string;
  type: 'work' | 'project';
  description?: string;
  techStack?: string;
  role?: string;
}

export default function TimelinePage() {
  const [groupedEvents, setGroupedEvents] = useState<Record<string, TimelineEvent[]>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [projects, experiences] = await Promise.all([
          getProjects(),
          getWorkExperience()
        ]);

        const events: TimelineEvent[] = [
          ...experiences.map(e => ({
            id: e.id,
            year: e.startDate.match(/\d{4}/)?.[0] || 'Active',
            date: e.startDate,
            title: e.role,
            subtitle: e.company,
            type: 'work' as const,
            description: e.description,
            role: e.employmentType
          })),
          ...projects.map(p => ({
            id: p.id,
            year: p.startDate?.match(/\d{4}/)?.[0] || new Date(p.createdAt).getFullYear().toString(),
            date: p.startDate || p.createdAt,
            title: p.name,
            subtitle: p.role,
            type: 'project' as const,
            description: p.description,
            techStack: p.techStack
          }))
        ];

        // Sort events: Year descending, then within year by specific date/creation
        const sorted = events.sort((a, b) => b.year.localeCompare(a.year));

        // Group by year
        const groups: Record<string, TimelineEvent[]> = {}
        sorted.forEach(event => {
          if (!groups[event.year]) groups[event.year] = []
          groups[event.year].push(event)
        })
        setGroupedEvents(groups)
      } catch (error) {
        console.error("Failed to load timeline data", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const years = Object.keys(groupedEvents).sort((a, b) => b.localeCompare(a))

  if (loading) {
    return (
      <div className="container mx-auto p-20 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-4xl p-6 space-y-12">
      <header className="flex justify-between items-end border-b border-slate-100 pb-8">
        <div className="space-y-2">
          <h1 className="font-headline text-5xl font-bold tracking-tighter text-slate-900">Timeline</h1>
          <p className="text-muted-foreground text-lg">Your professional legacy, mapped chronologically.</p>
        </div>
        <div className="hidden md:flex flex-col items-end gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-primary/50">
          <Sparkles className="h-4 w-4 mb-1" />
          <span>Professional Evolution</span>
        </div>
      </header>

      <div className="relative">
        {years.length > 0 ? (
          years.map((year) => (
            <div key={year} className="mb-16">
              {/* Year Header */}
              <div className="flex items-center gap-6 mb-10">
                <div className="relative">
                  <div className="bg-primary text-white px-6 py-2 rounded-xl font-headline font-black text-2xl shadow-lg shadow-primary/20 border border-white/10">
                    {year}
                  </div>
                </div>
                <div className="h-px flex-1 bg-gradient-to-r from-primary/30 via-slate-100 to-transparent" />
              </div>

              {/* Events List */}
              <div className="space-y-8 ml-6 md:ml-10 border-l-2 border-dashed border-slate-200 pl-10 md:pl-16">
                {groupedEvents[year].map((event) => (
                  <div key={event.id} className="relative group">
                    {/* Node Dot */}
                    <div className={cn(
                      "absolute -left-[51px] md:-left-[75px] top-8 h-4 w-4 rounded-full bg-white border-4 group-hover:scale-150 group-hover:shadow-lg transition-all duration-300",
                      event.type === 'work' ? "border-primary group-hover:shadow-primary/40" : "border-indigo-400 group-hover:shadow-indigo-400/40"
                    )} />
                    
                    <Link href={event.type === 'work' ? '/profile' : `/projects/${event.id}`}>
                      <Card className="glass-card hover:bg-white transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 group/card border-slate-200">
                        <CardContent className="p-8">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="space-y-4 flex-1">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
                                  {event.type === 'work' ? <Briefcase className="h-3 w-3" /> : <Box className="h-3 w-3" />}
                                  {event.type === 'work' ? 'Experience' : 'Artifact'}
                                </div>
                                <div className="flex items-center gap-3 flex-wrap">
                                  <h3 className="font-headline text-2xl font-bold group-hover/card:text-primary transition-colors tracking-tight text-slate-900">
                                    {event.title}
                                  </h3>
                                  <Badge variant="secondary" className={cn(
                                    "text-[10px] font-bold uppercase py-0.5",
                                    event.type === 'work' ? "bg-primary/10 text-primary border-primary/20" : "bg-indigo-50 text-indigo-600 border-indigo-100"
                                  )}>
                                    {event.subtitle}
                                  </Badge>
                                </div>
                                <p className="text-slate-600 text-sm line-clamp-2 leading-relaxed italic font-medium">
                                  {event.description || "Building high-impact professional solutions and expanding technical reach."}
                                </p>
                              </div>

                              {event.techStack && (
                                <div className="flex flex-wrap gap-2">
                                  {event.techStack.split(',').slice(0, 5).map(tech => (
                                    <span key={tech} className="text-[9px] font-bold text-accent uppercase tracking-widest px-2 py-1 bg-accent/5 rounded border border-accent/10">
                                      {tech.trim()}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                            
                            <div className="flex items-center justify-center h-12 w-12 rounded-full bg-slate-50 border border-slate-100 group-hover/card:border-primary/20 group-hover/card:bg-primary/5 transition-all">
                              <ChevronRight className="h-5 w-5 text-slate-400 group-hover/card:text-primary" />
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
          <div className="flex flex-col items-center justify-center py-32 text-center bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
            <div className="p-6 rounded-full bg-white mb-6 shadow-sm">
              <Calendar className="h-12 w-12 text-slate-300" />
            </div>
            <h3 className="font-headline text-2xl font-bold text-slate-900">Timeline Empty</h3>
            <p className="text-muted-foreground mt-2 max-w-xs mx-auto leading-relaxed text-sm">
              Your professional journey is just beginning. Add work history and projects to visualize your growth over time.
            </p>
            <div className="flex gap-4 mt-8">
              <Button asChild variant="outline" className="font-bold border-primary/20 text-primary">
                <Link href="/profile">Add Work History</Link>
              </Button>
              <Button asChild className="bg-primary font-bold">
                <Link href="/projects/new">Add First Project</Link>
              </Button>
            </div>
          </div>
        )}
      </div>

      <footer className="pt-20 text-center opacity-30">
        <div className="h-px w-24 bg-primary mx-auto mb-4" />
        <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-slate-900">Chronological Record Verified</p>
      </footer>
    </div>
  )
}
