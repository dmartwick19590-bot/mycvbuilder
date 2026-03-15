"use client"

import { useState, useEffect, useRef } from "react"
import { createAIJob, getAIJob } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { 
  Sparkles, 
  BrainCircuit, 
  Target, 
  TrendingUp, 
  ShieldAlert, 
  Zap, 
  Loader2, 
  Clock, 
  CheckCircle2, 
  Lightbulb,
  ArrowRight,
  UserCircle
} from "lucide-react"
import { processCareerAnalysisJob } from "@/ai/flows/ai-career-analyzer"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

export default function CareerAnalyzerPage() {
  const [inputData, setRawData] = useState("")
  const [analyzing, setAnalyzing] = useState(false)
  const [insights, setInsights] = useState<any>(null)
  const [jobStatus, setJobStatus] = useState<'pending' | 'processing' | 'completed' | 'failed' | null>(null)
  const pollingInterval = useRef<NodeJS.Timeout | null>(null)
  const { toast } = useToast()

  const pollJobStatus = async (id: string) => {
    try {
      const job = await getAIJob(id)
      if (!job) return

      setJobStatus(job.status)

      if (job.status === 'completed' && job.result) {
        setInsights(job.result)
        setAnalyzing(false)
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        toast({ title: "Analysis Successful", description: "Your career intelligence report is ready." })
      } else if (job.status === 'failed') {
        setAnalyzing(false)
        if (pollingInterval.current) {
          clearInterval(pollingInterval.current)
          pollingInterval.current = null
        }
        toast({ title: "Analysis Failed", variant: "destructive", description: job.error || "AI is busy." })
      }
    } catch (error: any) {
      console.error("Polling error:", error?.message || error)
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current)
        pollingInterval.current = null
      }
      setAnalyzing(false)
    }
  }

  const handleRunAnalysis = async () => {
    if (!inputData.trim() || analyzing) return
    
    setAnalyzing(true)
    setJobStatus('pending')
    try {
      const jobId = await createAIJob('career_analysis', { rawProfileData: inputData })
      
      processCareerAnalysisJob(jobId).catch(err => {
        console.error("Worker trigger fault:", err?.message || err);
      });

      if (pollingInterval.current) clearInterval(pollingInterval.current)
      pollingInterval.current = setInterval(() => pollJobStatus(jobId), 2000)

      toast({ title: "Analysis Dispatched" })
    } catch (error: any) {
      setAnalyzing(false)
      toast({ title: "Submission Failed", variant: "destructive", description: error?.message || "Internal error" })
    }
  }

  useEffect(() => {
    return () => {
      if (pollingInterval.current) clearInterval(pollingInterval.current)
    }
  }, [])

  return (
    <div className="container mx-auto max-w-5xl p-4 md:p-8 space-y-12 pb-24">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-black uppercase tracking-widest">
          <BrainCircuit className="h-3 w-3" /> Career Intelligence Engine
        </div>
        <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase">AI Career Analyzer</h1>
        <p className="text-slate-500 font-medium max-w-2xl leading-relaxed">
          Paste your resume, GitHub README, or LinkedIn profile. Our intelligence engine will deconstruct your professional identity to reveal strategic growth paths.
        </p>
      </header>

      <div className="grid gap-12 lg:grid-cols-12 items-start">
        {/* INPUT SECTION */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="glass-card overflow-hidden border-slate-200 shadow-xl shadow-slate-200/20">
            <CardHeader className="bg-slate-50/50 border-b">
              <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <UserCircle className="h-4 w-4" /> Professional Context
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="space-y-2">
                <Textarea 
                  placeholder="Paste CV content or profile summary here..." 
                  className="min-h-[300px] bg-white border-slate-200 focus:ring-primary/20 text-md leading-relaxed"
                  value={inputData}
                  onChange={(e) => setRawData(e.target.value)}
                />
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Minimum 100 words recommended for high-signal analysis.</p>
              </div>
              <Button 
                onClick={handleRunAnalysis} 
                disabled={analyzing || !inputData.trim()} 
                className="w-full h-12 brand-gradient text-white font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20"
              >
                {analyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Zap className="mr-2 h-4 w-4" />}
                {analyzing ? "Synthesizing Patterns..." : "Run Intelligence Analysis"}
              </Button>
            </CardContent>
          </Card>

          {analyzing && (
            <div className="p-6 rounded-3xl border border-primary/20 bg-primary/5 flex flex-col items-center gap-4 text-center animate-in fade-in zoom-in-95">
              <div className="relative">
                <div className="h-16 w-16 rounded-full border-4 border-slate-100 border-t-primary animate-spin" />
                <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-6 w-6 text-primary animate-pulse" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-black uppercase tracking-widest text-primary">
                  {jobStatus === 'pending' ? "Queuing Infrastructure" : "Deconstructing Experience"}
                </p>
                <p className="text-[10px] text-slate-400 font-bold max-w-[200px]">This multi-stage analysis cross-references your skills with 2026 industry benchmarks.</p>
              </div>
            </div>
          )}
        </div>

        {/* OUTPUT SECTION */}
        <div className="lg:col-span-7 space-y-10">
          {insights ? (
            <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
              {/* Score Header */}
              <div className="grid grid-cols-2 gap-6">
                <Card className="glass-card border-slate-200">
                  <CardContent className="pt-6">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Impact Rating</p>
                    <div className="flex items-end gap-2">
                      <span className="text-5xl font-black tracking-tighter text-indigo-600">{insights.overallRating}</span>
                      <span className="text-xl font-black text-slate-300 mb-1">/ 10</span>
                    </div>
                    <Progress value={insights.overallRating * 10} className="h-1.5 mt-4 bg-indigo-50" />
                  </CardContent>
                </Card>
                <Card className="glass-card border-slate-200 bg-green-50/30">
                  <CardContent className="pt-6">
                    <p className="text-[10px] font-black text-green-600 uppercase tracking-widest mb-2">Analysis Status</p>
                    <div className="flex items-center gap-2 text-green-700 font-black uppercase tracking-tight">
                      <CheckCircle2 className="h-5 w-5" /> VERIFIED
                    </div>
                    <p className="text-[10px] text-green-600/60 mt-4 font-bold uppercase tracking-widest">Profile Optimized for ATS</p>
                  </CardContent>
                </Card>
              </div>

              {/* Strengths & Weaknesses */}
              <div className="grid gap-8 md:grid-cols-2">
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-500" /> Core Strengths
                  </h3>
                  <div className="space-y-3">
                    {insights.strengths.map((s: string, i: number) => (
                      <div key={i} className="flex gap-3 items-start p-3 rounded-2xl bg-green-50/50 border border-green-100 text-sm font-medium text-slate-700 leading-relaxed">
                        <div className="mt-1 h-1.5 w-1.5 rounded-full bg-green-500 shrink-0" />
                        {s}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-amber-500" /> Critical Weaknesses
                  </h3>
                  <div className="space-y-3">
                    {insights.weaknesses.map((w: string, i: number) => (
                      <div key={i} className="flex gap-3 items-start p-3 rounded-2xl bg-amber-50/50 border border-amber-100 text-sm font-medium text-slate-700 leading-relaxed">
                        <div className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                        {w}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Skill Gaps */}
              <section className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" /> Industry Skill Gaps
                </h3>
                <div className="flex flex-wrap gap-2">
                  {insights.skillGaps.map((gap: string, i: number) => (
                    <Badge key={i} variant="outline" className="px-4 py-2 rounded-xl border-slate-200 bg-white text-slate-600 font-bold uppercase text-[10px] tracking-widest shadow-sm">
                      {gap}
                    </Badge>
                  ))}
                </div>
              </section>

              {/* Career Suggestions */}
              <section className="space-y-6">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-indigo-500" /> Strategic Growth Paths
                </h3>
                <div className="grid gap-4">
                  {insights.careerSuggestions.map((path: any, i: number) => (
                    <div key={i} className="group p-6 rounded-3xl bg-slate-900 text-white space-y-3 transition-all hover:ring-4 hover:ring-indigo-500/20">
                      <div className="flex items-center justify-between">
                        <h4 className="text-lg font-black tracking-tight uppercase group-hover:text-primary transition-colors">{path.title}</h4>
                        <ArrowRight className="h-5 w-5 text-slate-700 group-hover:text-primary transition-all" />
                      </div>
                      <p className="text-sm text-slate-400 leading-relaxed font-medium">{path.reason}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="h-[600px] rounded-[3rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-12 space-y-6 bg-slate-50/50">
              <div className="p-6 bg-white rounded-full shadow-xl shadow-slate-200/50">
                <BrainCircuit className="h-12 w-12 text-slate-200" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-black uppercase tracking-tight text-slate-400">Intelligence Pending</h3>
                <p className="text-sm text-slate-400 font-medium max-w-xs leading-relaxed italic">
                  "The AI cannot architect your future until you provide the blueprints of your past."
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
