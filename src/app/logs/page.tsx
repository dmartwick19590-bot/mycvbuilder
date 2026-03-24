"use client"

import { useState, useEffect, useRef, useMemo } from "react"
import { useSupabaseClient } from "@supabase/auth-helpers-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { getLogs, saveLog, getProjects, createAIJob, getAIJob, updateLog } from "@/lib/store"
import { WorkLog, Project } from "@/lib/types"
import * as Recharts from "recharts"
import { 
  History, 
  Wand2, 
  Loader2, 
  Sparkles, 
  Plus, 
  X, 
  Clock, 
  Info, 
  TrendingUp, 
  Target, 
  Github, 
  Globe, 
  Zap,
  CheckCircle2,
  AlertCircle,
  Activity,
  Layers,
  ArrowRight,
  Eye,
  EyeOff,
  Gauge,
  Tags,
  Stars,
  BrainCircuit,
  BarChart3,
  Award,
  ZapOff,
  CalendarDays,
  Gem,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Flame,
  Trophy,
  BarChart,
  Maximize2,
  Minimize2,
  FileText,
  Search,
  Wrench,
  UserCircle,
  Building2,
  Box,
  LayoutList,
  ZapIcon,
  List,
  Filter,
  Link as LinkIcon,
  Star,
  Pin,
  ArrowDown
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { enhanceLog } from "@/ai/flows/ai-log-enhancer"
import { extractSignals } from "@/ai/flows/ai-signal-extractor"
import { generateWeeklySummary, type WeeklySummaryOutput } from "@/ai/flows/ai-weekly-summary"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog"
import { useRouter } from "next/navigation"
import { format, subDays, isSameDay, parseISO, startOfDay, startOfWeek, endOfWeek, startOfMonth, subMonths, endOfMonth } from "date-fns"

const DRAFT_KEY = "resolyn_log_draft"

type ViewMode = "detailed" | "compact" | "insight";
type Timeframe = "daily" | "weekly" | "monthly";

export default function LogsPage() {
  const supabase = useSupabaseClient()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  
  // Structured State
  const [content, setContent] = useState("")
  const [aiSummary, setAiSummary] = useState("")
  const [impact, setImpact] = useState("")
  const [workType, setWorkType] = useState<string>("Feature")
  const [effort, setEffort] = useState<string>("Deep Work")
  const [isPortfolioWorthy, setIsPortfolioWorthy] = useState(false)
  const [projectId, setProjectId] = useState<string>("none")
  
  // Skills/Tech
  const [skillInput, setSkillInput] = useState("")
  const [skills, setSkills] = useState<string[]>([])
  
  // Links
  const [githubUrl, setGithubUrl] = useState("")
  const [liveUrl, setLiveUrl] = useState("")
  
  // Data
  const [logs, setLogs] = useState<WorkLog[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [enhancing, setEnhancing] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [jobStatus, setJobStatus] = useState<'pending' | 'processing' | 'completed' | 'failed' | null>(null)
  
  // View Control
  const [viewMode, setViewMode] = useState<ViewMode>("compact")
  const [timeframe, setTimeframe] = useState<Timeframe>("daily")
  
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("")
  const [filterProjectId, setFilterProjectId] = useState<string>("all")
  const [filterType, setFilterType] = useState<string>("all")
  const [filterSkill, setFilterSkill] = useState<string>("all")
  
  // Promotion State
  const [selectedLogForPromotion, setSelectedLogForPromotion] = useState<WorkLog | null>(null)
  const [promotingToExistingId, setPromotingToExistingId] = useState<string>("none")
  const [isPromoting, setIsPromoting] = useState(false)
  
  // Weekly Intelligence State
  const [weeklySummary, setWeeklySummary] = useState<WeeklySummaryOutput | null>(null)
  const [loadingSummary, setLoadingSummary] = useState(false)

  // UX: Expand/Collapse State
  const [expandedLogs, setExpandedLogs] = useState<Set<string>>(new Set())
  
  const pollingInterval = useRef<NodeJS.Timeout | null>(null)
  const { toast } = useToast()

  // --- HYDRATION GUARD ---
  useEffect(() => {
    setMounted(true)
  }, [])

  // --- AUTO-SAVE DRAFTS ---
  useEffect(() => {
    const savedDraft = localStorage.getItem(DRAFT_KEY)
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft)
        setContent(draft.content || "")
        setAiSummary(draft.aiSummary || "")
        setImpact(draft.impact || "")
        setWorkType(draft.workType || "Feature")
        setEffort(draft.effort || "Deep Work")
        setIsPortfolioWorthy(draft.isPortfolioWorthy || false)
        setProjectId(draft.projectId || "none")
        setSkills(draft.skills || [])
        setGithubUrl(draft.githubUrl || "")
        setLiveUrl(draft.liveUrl || "")
      } catch (e) {
        console.error("Failed to load draft")
      }
    }
  }, [])

  useEffect(() => {
    const draft = {
      content, aiSummary, impact, workType, effort, isPortfolioWorthy, projectId, skills, githubUrl, liveUrl
    }
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
  }, [content, aiSummary, impact, workType, effort, isPortfolioWorthy, projectId, skills, githubUrl, liveUrl])

  // --- TIMELINE INTELLIGENCE ---
  const timelineData = useMemo(() => {
    if (loading || !mounted) return [];
    
    if (timeframe === 'daily') {
      const last14Days = Array.from({ length: 14 }, (_, i) => subDays(new Date(), i)).reverse();
      return last14Days.map(date => {
        const dayLogs = logs.filter(l => isSameDay(parseISO(l.createdAt), date));
        const hasMilestone = dayLogs.some(l => {
          const lines = l.content.split('\n');
          const depth = lines.find(line => line.startsWith('DEPTH:'))?.replace('DEPTH: ', '') || "";
          return depth === 'Major Milestone';
        });
        return {
          label: format(date, 'MMM dd'),
          count: dayLogs.length,
          isMilestone: hasMilestone,
          fullDate: date
        };
      });
    } else if (timeframe === 'weekly') {
      const weeks = Array.from({ length: 8 }, (_, i) => {
        const start = startOfWeek(subDays(new Date(), i * 7));
        const end = endOfWeek(start);
        return { start, end };
      }).reverse();
      
      return weeks.map(w => {
        const weekLogs = logs.filter(l => {
          const d = parseISO(l.createdAt);
          return d >= w.start && d <= w.end;
        });
        const hasMilestone = weekLogs.some(l => {
          const lines = l.content.split('\n');
          const depth = lines.find(line => line.startsWith('DEPTH:'))?.replace('DEPTH: ', '') || "";
          return depth === 'Major Milestone';
        });
        return {
          label: `W${format(w.start, 'w')}`,
          count: weekLogs.length,
          isMilestone: hasMilestone,
          fullDate: w.start
        };
      });
    } else {
      const months = Array.from({ length: 6 }, (_, i) => startOfMonth(subMonths(new Date(), i))).reverse();
      return months.map(m => {
        const start = m;
        const end = endOfMonth(m);
        const monthLogs = logs.filter(l => {
          const d = parseISO(l.createdAt);
          return d >= start && d <= end;
        });
        const hasMilestone = monthLogs.some(l => {
          const lines = l.content.split('\n');
          const depth = lines.find(line => line.startsWith('DEPTH:'))?.replace('DEPTH: ', '') || "";
          return depth === 'Major Milestone';
        });
        return {
          label: format(m, 'MMM'),
          count: monthLogs.length,
          isMilestone: hasMilestone,
          fullDate: m
        };
      });
    }
  }, [logs, loading, mounted, timeframe]);

  const streakStats = useMemo(() => {
    if (!mounted || logs.length === 0) return { current: 0, total: 0, milestones: 0 };
    
    let currentStreak = 0;
    let checkDate = startOfDay(new Date());
    
    while (true) {
      const hasLog = logs.some(l => isSameDay(parseISO(l.createdAt), checkDate));
      if (hasLog) {
        currentStreak++;
        checkDate = subDays(checkDate, 1);
      } else {
        if (currentStreak === 0 && isSameDay(checkDate, startOfDay(new Date()))) {
          checkDate = subDays(checkDate, 1);
          const hasLogYesterday = logs.some(l => isSameDay(parseISO(l.createdAt), checkDate));
          if (!hasLogYesterday) break;
        } else {
          break;
        }
      }
    }

    const milestones = logs.filter(l => {
      const lines = l.content.split('\n');
      const depth = lines.find(line => line.startsWith('DEPTH:'))?.replace('DEPTH: ', '') || "";
      return depth === 'Major Milestone';
    }).length;

    return {
      current: currentStreak,
      total: logs.length,
      milestones
    };
  }, [logs, mounted]);

  const signalStrength = useMemo(() => {
    let score = 0;
    if (content.length > 20) score += 15;
    if (aiSummary.length > 10) score += 15;
    if (impact.length > 15) score += 25;
    if (skills.length > 0) score += 15;
    if (projectId !== "none") score += 10;
    if (githubUrl || liveUrl) score += 10;
    if (isPortfolioWorthy) score += 10;
    return Math.min(score, 100);
  }, [content, aiSummary, impact, skills, projectId, githubUrl, liveUrl, isPortfolioWorthy]);

  const parseLogContent = (content: string) => {
    const lines = content.split('\n');
    return {
      summary: lines.find(l => l.startsWith('SUMMARY:'))?.replace('SUMMARY: ', '') || "",
      activity: lines.find(l => l.startsWith('ACTIVITY:'))?.replace('ACTIVITY: ', '') || content,
      impact: lines.find(l => l.startsWith('IMPACT:'))?.replace('IMPACT: ', '') || "",
      type: lines.find(l => l.startsWith('TYPE:'))?.replace('TYPE: ', '') || "Feature",
      depth: lines.find(l => l.startsWith('DEPTH:'))?.replace('DEPTH: ', '') || "Standard task",
      visibility: lines.find(l => l.startsWith('VISIBILITY:'))?.replace('VISIBILITY: ', '') || "PRIVATE",
      importance: lines.find(l => l.startsWith('IMPORTANCE:'))?.replace('IMPORTANCE: ', '') || "STANDARD"
    };
  }

  const calculateRelevanceScore = (log: WorkLog) => {
    const data = parseLogContent(log.content);
    const impactStr = data.impact;
    const summary = data.summary;
    
    let score = 2;
    if (impactStr && impactStr.length > 10) score += 3;
    if (summary && summary.length > 10) score += 2;
    if (log.technologies && log.technologies.length > 0) score += 1;
    if (log.projectId) score += 1;
    
    return Math.min(score, 10).toFixed(1);
  };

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

  useEffect(() => {
    fetchData()

    const channel = supabase
      .channel('realtime_logs')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'work_logs' }, () => {
        fetchData()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
      if (pollingInterval.current) clearInterval(pollingInterval.current)
    }
  }, [supabase])

  const handleAddSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()])
      setSkillInput("")
    }
  }

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill))
  }

  const handleEnhanceLog = async () => {
    if (!content.trim() || enhancing) return
    
    setEnhancing(true)
    try {
      const result = await enhanceLog({
        rawLog: content,
        impact: impact,
        workType: workType
      })
      setContent(result.enhancedLog)
      toast({ title: "Note Enhanced", description: "Converted raw notes into a professional statement." })
    } catch (error: any) {
      toast({ title: "Enhancement failed", variant: "destructive", description: error.message })
    } finally {
      setEnhancing(false)
    }
  }

  const handleSummarize = async () => {
    if (!content.trim() || enhancing) return
    setEnhancing(true)
    try {
      const result = await enhanceLog({
        rawLog: content,
        impact: impact,
        workType: workType
      })
      setAiSummary(result.enhancedLog)
      toast({ title: "AI Achievement Generated" })
    } catch (error: any) {
      toast({ title: "Summary failed", variant: "destructive", description: error.message })
    } finally {
      setEnhancing(false)
    }
  }

  const handleExtractInsights = async () => {
    if (!content.trim() || extracting) return
    
    setExtracting(true)
    try {
      const result = await extractSignals({ rawLog: content })
      
      setAiSummary(result.refinedActivity)
      if (result.impact) setImpact(result.impact)
      if (result.skills.length > 0) {
        const newSkills = Array.from(new Set([...skills, ...result.skills]))
        setSkills(newSkills)
      }
      if (result.workType) setWorkType(result.workType)
      if (result.effort) setEffort(result.effort)
      
      if (result.projectName) {
        const match = projects.find(p => p.name.toLowerCase().includes(result.projectName!.toLowerCase()))
        if (match) setProjectId(match.id)
      }

      toast({ 
        title: "Insights Found", 
        description: `Identified ${result.skills.length} skills and auto-filled results.` 
      })
    } catch (error: any) {
      toast({ title: "Extraction failed", variant: "destructive", description: error.message })
    } finally {
      setExtracting(false)
    }
  }

  const handleGenerateWeeklyIntelligence = async () => {
    if (logs.length === 0 || loadingSummary) return
    
    setLoadingSummary(true)
    try {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      
      const recentLogs = filteredLogs
        .filter(l => new Date(l.createdAt) >= oneWeekAgo)
        .map(l => l.content);

      if (recentLogs.length === 0) {
        toast({ title: "Not enough data", description: "Add more logs to generate your weekly story.", variant: "destructive" });
        setLoadingSummary(false);
        return;
      }

      const summary = await generateWeeklySummary({ logs: recentLogs });
      setWeeklySummary(summary);
      toast({ title: "Professional Story Ready", description: "Your weekly summary is now visible in Insight Mode." });
    } catch (error: any) {
      toast({ title: "Synthesis Failed", variant: "destructive", description: error.message });
    } finally {
      setLoadingSummary(false);
    }
  }

  const handleSave = async () => {
    if (!content.trim()) {
      toast({ title: "Description required", description: "Describe your work to save the log.", variant: "destructive" })
      return
    }

    try {
      const structuredPayload = [
        `SUMMARY: ${aiSummary}`,
        `ACTIVITY: ${content}`,
        `IMPACT: ${impact}`,
        `TYPE: ${workType}`,
        `DEPTH: ${effort}`,
        `VISIBILITY: ${isPortfolioWorthy ? 'PORTFOLIO' : 'PRIVATE'}`,
        `IMPORTANCE: STANDARD`
      ].join('\n');

      await saveLog({
        content: structuredPayload,
        projectId: projectId === "none" ? undefined : projectId,
        technologies: skills,
        githubUrl: githubUrl || undefined,
        liveUrl: liveUrl || undefined,
      })
      
      // Clear Draft
      localStorage.removeItem(DRAFT_KEY)
      setContent("")
      setAiSummary("")
      setImpact("")
      setWorkType("Feature")
      setEffort("Deep Work")
      setIsPortfolioWorthy(false)
      setProjectId("none")
      setSkills([])
      setGithubUrl("")
      setLiveUrl("")
      
      fetchData()
      toast({ title: "Achievement Saved", description: "Your update has been archived." })
    } catch (error) {
      toast({ title: "Save Failed", variant: "destructive" })
    }
  }

  const handleKeyboardSave = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSave()
    }
  }

  const handlePromoteLog = async () => {
    if (!selectedLogForPromotion || isPromoting) return
    
    setIsPromoting(true)
    try {
      if (promotingToExistingId === "none") {
        router.push(`/projects/new`)
        return
      }

      await updateLog(selectedLogForPromotion.id, { projectId: promotingToExistingId })
      toast({ title: "Promoted to Project", description: "Signal successfully linked." })
      setSelectedLogForPromotion(null)
      fetchData()
    } catch (error: any) {
      toast({ title: "Promotion Failed", variant: "destructive", description: error.message })
    } finally {
      setIsPromoting(false)
    }
  }

  const handleToggleImportance = async (log: WorkLog) => {
    const data = parseLogContent(log.content);
    const newImportance = data.importance === 'IMPORTANT' ? 'STANDARD' : 'IMPORTANT';
    
    const lines = log.content.split('\n');
    const updatedLines = lines.map(line => {
      if (line.startsWith('IMPORTANCE:')) return `IMPORTANCE: ${newImportance}`;
      return line;
    });

    if (!lines.some(l => l.startsWith('IMPORTANCE:'))) {
      updatedLines.push(`IMPORTANCE: ${newImportance}`);
    }

    try {
      await updateLog(log.id, { content: updatedLines.join('\n') });
      toast({ title: newImportance === 'IMPORTANT' ? "Pinned to Top" : "Unpinned" });
      fetchData();
    } catch (e) {
      toast({ title: "Update Failed", variant: "destructive" });
    }
  }

  const toggleLogExpansion = (id: string) => {
    setExpandedLogs(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const getWorkTypeIcon = (type: string) => {
    switch (type) {
      case 'Optimization': return '🔧';
      case 'Feature': return '✨';
      case 'Bug Fix': return '🐛';
      case 'Strategy': return '🎯';
      case 'Content': return '✍️';
      case 'Research': return '🔬';
      case 'Analytics': return '📊';
      case 'Community': return '🤝';
      default: return '📋';
    }
  }

  // --- FILTERING LOGIC ---
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const data = parseLogContent(log.content);
      
      const matchesSearch = searchTerm === "" || 
        data.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
        data.activity.toLowerCase().includes(searchTerm.toLowerCase()) ||
        data.impact.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.technologies?.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesProject = filterProjectId === "all" || log.projectId === filterProjectId;
      const matchesType = filterType === "all" || data.type === filterType;
      const matchesSkill = filterSkill === "all" || log.technologies?.includes(filterSkill);

      return matchesSearch && matchesProject && matchesType && matchesSkill;
    });
  }, [logs, searchTerm, filterProjectId, filterType, filterSkill]);

  const importantLogs = useMemo(() => {
    return filteredLogs.filter(l => parseLogContent(l.content).importance === 'IMPORTANT');
  }, [filteredLogs]);

  const otherLogs = useMemo(() => {
    return filteredLogs.filter(l => parseLogContent(l.content).importance !== 'IMPORTANT');
  }, [filteredLogs]);

  const uniqueSkills = useMemo(() => {
    const s = new Set<string>();
    logs.forEach(l => l.technologies?.forEach(tech => s.add(tech)));
    return Array.from(s).sort();
  }, [logs]);

  const renderLogItem = (log: WorkLog, isPinned = false) => {
    const data = parseLogContent(log.content);
    const isExpanded = expandedLogs.has(log.id);
    const valueScore = calculateRelevanceScore(log);
    const linkedProject = projects.find(p => p.id === log.projectId);

    if (viewMode === 'compact') {
      return (
        <div 
          key={log.id} 
          onClick={() => toggleLogExpansion(log.id)}
          className="group flex items-center justify-between p-5 rounded-2xl bg-white border border-slate-100 hover:border-primary/30 transition-all cursor-pointer shadow-sm hover:shadow-md"
        >
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className={cn(
              "h-2 w-2 rounded-full transition-colors shrink-0",
              isPinned ? "bg-amber-400" : "bg-slate-200 group-hover:bg-primary"
            )} />
            <div className="space-y-1 flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-900 line-clamp-2 leading-tight">
                {data.summary || data.activity}
              </p>
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-bold text-slate-400 uppercase">
                  {mounted ? format(parseISO(log.createdAt), 'MMM dd') : '...'}
                </span>
                {data.impact && <span className="text-[9px] font-black text-orange-500 uppercase truncate max-w-[150px]">🔥 {data.impact}</span>}
                <div className="flex gap-1 overflow-hidden">
                  {log.technologies?.slice(0, 2).map(t => (
                    <span key={t} className="text-[8px] font-black uppercase text-indigo-400 bg-indigo-50 px-1 rounded-sm">[{t}]</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0 ml-4">
            <span className="text-[10px] font-black text-slate-300 font-mono">{valueScore}</span>
            <ChevronRight className={cn("h-3.5 w-3.5 text-slate-300 group-hover:text-primary transition-all", isExpanded && "rotate-90")} />
          </div>
        </div>
      );
    }

    return (
      <Card key={log.id} className={cn(
        "group relative transition-all duration-300 border-slate-200/60 rounded-[1.5rem] shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 cursor-pointer overflow-hidden",
        isExpanded ? "ring-2 ring-primary/10 bg-white" : "bg-white/80 hover:bg-white",
        isPinned && !isExpanded && "border-amber-200 bg-amber-50/10"
      )} onClick={() => toggleLogExpansion(log.id)}>
        
        <button 
          onClick={(e) => { e.stopPropagation(); handleToggleImportance(log); }}
          className={cn(
            "absolute top-5 right-16 p-2 rounded-full transition-all z-10",
            data.importance === 'IMPORTANT' ? "text-amber-500 bg-amber-50" : "text-slate-200 hover:text-slate-400 hover:bg-slate-100"
          )}
        >
          <Star className={cn("h-4 w-4", data.importance === 'IMPORTANT' && "fill-current")} />
        </button>

        <CardHeader className={cn("p-8", isExpanded && "pb-4")}>
          <div className="flex justify-between items-start gap-6">
            <div className="space-y-5 flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 border border-slate-200/50 shadow-sm">
                  <span className="text-sm">{getWorkTypeIcon(data.type)}</span>
                  <span className="text-[10px] font-black uppercase tracking-widest">{data.type}</span>
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {mounted ? format(parseISO(log.createdAt), 'MMM dd, yyyy') : '...'}
                </span>
              </div>
              
              <h3 className={cn(
                "text-xl font-black text-slate-900 leading-tight transition-colors group-hover:text-primary",
                !isExpanded && "line-clamp-2"
              )}>
                {data.summary || data.activity}
              </h3>

              {data.impact && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-50 border border-orange-100 text-orange-700 shadow-sm">
                  <Flame className="h-4 w-4 shrink-0 text-orange-500" />
                  <span className="text-[11px] font-black uppercase tracking-tight">Growth: {data.impact}</span>
                </div>
              )}

              {!isExpanded && (log.technologies?.length || 0) > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {log.technologies?.slice(0, 4).map(t => (
                    <span key={t} className="text-[9px] font-black uppercase tracking-[0.1em] px-2 py-0.5 rounded bg-indigo-50/50 text-indigo-600 border border-indigo-100/50">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
            
            <div className="flex flex-col items-end gap-6 shrink-0">
              <div className="text-right">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Relevance</p>
                <div className={cn(
                  "text-3xl font-black tracking-tighter leading-none",
                  Number(valueScore) > 8 ? "text-green-500" : Number(valueScore) > 5 ? "text-primary" : "text-slate-300"
                )}>
                  {valueScore}
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-11 w-11 rounded-2xl bg-slate-50 group-hover:bg-primary/10 transition-all border border-slate-100 shadow-sm">
                {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </CardHeader>

        {isExpanded && (
          <CardContent className="px-8 pb-8 pt-2 space-y-10 animate-in fade-in slide-in-from-top-2 duration-300" onClick={(e) => e.stopPropagation()}>
            {/* --- BEFORE -> AFTER TRANSFORMATION --- */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" /> AI Impact Transformation
                </Label>
              </div>
              <div className="grid md:grid-cols-2 gap-6 p-1 rounded-3xl bg-slate-50/50 border border-slate-100 overflow-hidden">
                <div className="p-6 space-y-3 bg-white/50 rounded-[1.25rem]">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Raw Input</p>
                  <p className="text-sm text-slate-500 leading-relaxed font-medium italic">"{data.activity}"</p>
                </div>
                <div className="p-6 space-y-3 bg-primary/5 rounded-[1.25rem] border border-primary/10 relative">
                  <ArrowDown className="absolute -left-3 top-1/2 -translate-y-1/2 h-6 w-6 text-primary md:rotate-[270deg] hidden md:block" />
                  <p className="text-[9px] font-black uppercase tracking-widest text-primary">AI Refined for CV</p>
                  <p className="text-sm text-slate-900 leading-relaxed font-bold">"{data.summary || 'Click ✨ Summarize to generate'}"</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Tags className="h-4 w-4" /> Technical Context
                </Label>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Badge variant="outline" className="text-[10px] font-black uppercase px-4 py-1.5 bg-white border-slate-200">{data.depth}</Badge>
                {data.visibility === 'PORTFOLIO' && (
                  <Badge className="bg-indigo-50 text-indigo-600 border-indigo-100 text-[10px] font-black uppercase px-4 py-1.5 shadow-sm">
                    <Eye className="h-3.5 w-3.5 mr-2" /> Portfolio Visible
                  </Badge>
                )}
                {log.technologies?.map(t => (
                  <Badge key={t} variant="secondary" className="bg-white border-slate-200 text-slate-600 text-[10px] font-bold px-4 py-1.5 shadow-sm">
                    {t}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between pt-8 border-t border-slate-100 gap-8">
              <div className="flex items-center gap-5 w-full sm:w-auto">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button 
                      className={cn(
                        "h-11 px-8 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg transition-all flex-1 sm:flex-none",
                        linkedProject ? "bg-green-500 text-white" : "brand-gradient text-white"
                      )}
                      onClick={(e) => { e.stopPropagation(); setSelectedLogForPromotion(log); }}
                    >
                      {linkedProject ? <><CheckCircle2 className="h-4 w-4 mr-2" /> Linked</> : <><Sparkles className="h-4 w-4 mr-2" /> Promote to Project</>}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md rounded-[2.5rem]" onClick={(e) => e.stopPropagation()}>
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-black uppercase tracking-tight">Elevate Update</DialogTitle>
                      <DialogDescription className="text-xs font-medium leading-relaxed">
                        Attach this update to a project to build its story.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-8 pt-6">
                      <div className="space-y-4">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Target Project</Label>
                        <Select value={promotingToExistingId} onValueChange={setPromotingToExistingId}>
                          <SelectTrigger className="h-14 rounded-2xl shadow-sm border-slate-200">
                            <SelectValue placeholder="Choose project..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Create new project from this log</SelectItem>
                            {projects.map(p => (
                              <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter className="pt-8">
                      <Button onClick={(e) => { e.stopPropagation(); handlePromoteLog(); }} disabled={isPromoting} className="w-full brand-gradient text-white font-black uppercase tracking-widest h-14 shadow-xl shadow-indigo-500/20 rounded-2xl">
                        {isPromoting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Layers className="h-4 w-4 mr-2" />}
                        {promotingToExistingId === "none" ? "Seed New Project" : "Confirm Link"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
                {linkedProject && <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate max-w-[180px]">Project: <span className="text-slate-900 font-black">{linkedProject.name}</span></p>}
              </div>
              <div className="flex gap-3 shrink-0">
                {log.githubUrl && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a href={log.githubUrl} target="_blank" rel="noopener" className="p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-all border border-slate-100 shadow-sm"><Github className="h-4 w-4 text-slate-300" /></a>
                    </TooltipTrigger>
                    <TooltipContent><p>GitHub Link</p></TooltipContent>
                  </Tooltip>
                )}
                {log.liveUrl && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a href={log.liveUrl} target="_blank" rel="noopener" className="p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-all border border-slate-100 shadow-sm"><Globe className="h-4 w-4 text-slate-300" /></a>
                    </TooltipTrigger>
                    <TooltipContent><p>Live Link</p></TooltipContent>
                  </Tooltip>
                )}
              </div>
            </div>
          </CardContent>
        )}
      </Card>
    );
  };

  return (
    <div className="container mx-auto max-w-5xl p-4 md:p-8 space-y-12 pb-32">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-black uppercase tracking-widest">
          <Activity className="h-3 w-3" /> Work Log & Story
        </div>
        <h1 className="font-headline text-4xl font-black tracking-tight text-slate-900 uppercase">Daily Updates</h1>
        <p className="text-slate-500 font-medium max-w-2xl leading-relaxed">
          Record your daily progress. Resolyn uses AI to turn these updates into your professional history automatically.
        </p>
      </header>

      {/* --- CAREER ACTIVITY TIMELINE --- */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" /> Activity Momentum
          </h2>
          <div className="flex gap-4">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-100 text-[10px] font-black uppercase text-orange-600">
              <Flame className="h-3.5 w-3.5" /> {streakStats.current} Day Streak
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-[10px] font-black uppercase text-indigo-600">
              <Trophy className="h-3.5 w-3.5" /> {streakStats.milestones} Milestones
            </div>
          </div>
        </div>

        <Card className="glass-card border-slate-200 bg-white shadow-xl rounded-[2.5rem] overflow-hidden">
          <CardContent className="p-8">
            <div className="grid gap-10 md:grid-cols-12 items-start">
              <div className="md:col-span-3 space-y-6 border-r border-slate-100 pr-8 md:min-h-[280px] flex flex-col justify-center">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Updates</p>
                  <p className="text-3xl font-black tracking-tighter text-slate-900">{streakStats.total}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Daily Velocity</p>
                  <div className="flex items-baseline gap-1">
                    <p className="text-2xl font-black text-primary">{(streakStats.total / 30).toFixed(1)}</p>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">logs / day</span>
                  </div>
                </div>
                <div className="pt-2">
                  <Badge variant="outline" className="bg-primary/5 text-primary border-primary/10 text-[9px] font-black uppercase tracking-widest">
                    History Optimized
                  </Badge>
                </div>
              </div>

              <div className="md:col-span-9 w-full space-y-8 flex flex-col">
                <div className="flex justify-center">
                  <div className="inline-flex bg-slate-100 p-1 rounded-xl shadow-inner">
                    {[
                      { id: 'daily', label: 'Daily' },
                      { id: 'weekly', label: 'Weekly' },
                      { id: 'monthly', label: 'Monthly' }
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        onClick={() => setTimeframe(mode.id as Timeframe)}
                        className={cn(
                          "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                          timeframe === mode.id 
                            ? "bg-white text-primary shadow-md" 
                            : "text-slate-400 hover:text-slate-600"
                        )}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-[160px] w-full">
                  {mounted && (
                    <Recharts.ResponsiveContainer width="100%" height="100%">
                      <Recharts.BarChart data={timelineData}>
                        <Recharts.XAxis 
                          dataKey="label" 
                          fontSize={9} 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#94a3b8', fontWeight: 700 }}
                        />
                        <Recharts.Tooltip 
                          cursor={{ fill: 'rgba(79, 70, 229, 0.05)', radius: 8 }}
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0].payload;
                              return (
                                <div className="bg-slate-900 p-3 rounded-xl shadow-2xl border border-white/10">
                                  <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">{data.label}</p>
                                  <div className="flex items-center gap-2">
                                    <Zap className="h-3 w-3 text-primary" />
                                    <p className="text-xs font-bold text-white">{data.count} Updates Recorded</p>
                                  </div>
                                  {data.isMilestone && (
                                    <div className="mt-2 flex items-center gap-2 text-green-400">
                                      <Trophy className="h-3 w-3" />
                                      <p className="text-[9px] font-black uppercase">Major Milestone Reached</p>
                                    </div>
                                  )}
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Recharts.Bar dataKey="count" radius={[6, 6, 6, 6]}>
                          {timelineData.map((entry, index) => (
                            <Recharts.Cell 
                              key={`cell-${index}`} 
                              fill={entry.isMilestone ? '#4F46E5' : entry.count > 0 ? '#818CF8' : '#F1F5F9'} 
                              className="transition-all duration-500 hover:opacity-80"
                            />
                          ))}
                        </Recharts.Bar>
                      </Recharts.BarChart>
                    </Recharts.ResponsiveContainer>
                  )}
                </div>
                <div className="pt-4 flex justify-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Active Period</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-slate-100" />
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">No Activity</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Trophy className="h-3 w-3 text-primary" />
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Milestone</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <div className="grid gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-10">
          <Card className="glass-card bg-white shadow-2xl border-slate-200/60 overflow-hidden rounded-[2.5rem]">
            <CardHeader className="bg-slate-50/50 border-b pb-6 px-8">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" /> Record Daily Win
                </CardTitle>
                <div className="flex flex-col items-end gap-1.5 min-w-[120px]">
                  <div className="flex justify-between w-full text-[9px] font-black uppercase tracking-widest text-slate-400">
                    <span>Entry Quality</span>
                    <span className={cn(
                      "font-mono",
                      signalStrength > 80 ? "text-green-500" : signalStrength > 50 ? "text-indigo-500" : "text-slate-400"
                    )}>{signalStrength}%</span>
                  </div>
                  <Progress value={signalStrength} className="h-1.5 w-full bg-slate-100" />
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="p-8 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">What did you build or learn?</Label>
                    <Tooltip>
                      <TooltipTrigger asChild><Info className="h-3.5 w-3.5 text-slate-300 cursor-help" /></TooltipTrigger>
                      <TooltipContent><p className="max-w-xs">Example: Architected a scalable AI-powered dashboard system using Next.js.</p></TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="flex gap-2">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={handleExtractInsights}
                          disabled={!content.trim() || extracting}
                          className="h-7 px-3 border-indigo-200 text-indigo-600 font-black uppercase text-[9px] tracking-widest hover:bg-indigo-50 transition-all group"
                        >
                          {extracting ? <Loader2 className="h-3 w-3 animate-spin mr-1.5" /> : <BrainCircuit className="h-3 w-3 mr-1.5 text-indigo-500 group-hover:scale-110 transition-transform" />}
                          {extracting ? "Extracting..." : "🧠 Extract Insights"}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>AI scans your notes to auto-fill the details below.</p>
                      </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={handleEnhanceLog}
                          disabled={!content.trim() || enhancing}
                          className="h-7 px-3 bg-primary/5 text-primary font-black uppercase text-[9px] tracking-widest hover:bg-primary/10 transition-all group"
                        >
                          {enhancing ? <Loader2 className="h-3 w-3 animate-spin mr-1.5" /> : <Stars className="h-3 w-3 mr-1.5 text-primary group-hover:scale-110 transition-transform" />}
                          {enhancing ? "Enhancing..." : "✨ Enhance Notes"}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Rewrites raw notes into senior-level statements.</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>
                <Textarea 
                  placeholder="Describe what you built, improved, or learned today… (Example: Built dashboard using Next.js)"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  onKeyDown={handleKeyboardSave}
                  className="min-h-[100px] bg-slate-50/50 border-slate-200 text-md leading-relaxed focus:ring-primary/20 rounded-2xl"
                />
              </div>

              {/* AI ACHIEVEMENT LINE */}
              <div className="space-y-4 p-6 rounded-3xl bg-primary/5 border border-primary/10 shadow-sm transition-all hover:bg-primary/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                      <FileText className="h-3.5 w-3.5" /> AI-Refined Achievement (For CV)
                    </Label>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={handleSummarize}
                    disabled={!content.trim() || enhancing}
                    className="h-6 px-2 text-[8px] font-black uppercase text-primary hover:bg-primary/10"
                  >
                    {enhancing ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Sparkles className="h-3 w-3 mr-1" />}
                    ✨ Summarize
                  </Button>
                </div>
                <Input 
                  placeholder="AI-generated achievement statement..."
                  value={aiSummary}
                  onChange={(e) => setAiSummary(e.target.value)}
                  className="h-12 bg-white border-primary/20 rounded-xl focus:ring-primary/20 font-bold text-slate-900"
                />
              </div>

              <div className="p-6 rounded-3xl bg-indigo-50/30 border border-indigo-100 shadow-sm space-y-4 transition-all hover:bg-indigo-50/50">
                <div className="flex items-center gap-2">
                  <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500 flex items-center gap-2">
                    <TrendingUp className="h-3.5 w-3.5" /> What was the impact?
                  </Label>
                </div>
                <Input 
                  placeholder="e.g. Increased engagement by 25% through content optimization..."
                  value={impact}
                  onChange={(e) => setImpact(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                  className="h-12 bg-white border-slate-200 rounded-xl focus:ring-indigo-500/20 font-bold text-indigo-900"
                />
              </div>

              <div className="grid gap-8 md:grid-cols-2">
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Classification</Label>
                  <Select value={workType} onValueChange={setWorkType}>
                    <SelectTrigger className="h-12 rounded-xl bg-white border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {['Feature', 'Bug Fix', 'Optimization', 'Strategy', 'Content', 'Research', 'Analytics', 'Community'].map(t => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Depth</Label>
                  <Select value={effort} onValueChange={setEffort}>
                    <SelectTrigger className="h-12 rounded-xl bg-white border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {['Quick Win', 'Standard task', 'Deep Work', 'Major Milestone'].map(e => (
                        <SelectItem key={e} value={e}>{e}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <Tags className="h-3.5 w-3.5" /> Skill Tags
                  </Label>
                </div>
                <div className="flex gap-2">
                  <Input 
                    placeholder="Add skill (e.g. Next.js, AI)..." 
                    value={skillInput}
                    onChange={e => setSkillInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (handleAddSkill(), e.preventDefault())}
                    className="h-12 rounded-xl border-slate-200"
                  />
                  <Button variant="outline" onClick={handleAddSkill} className="h-12 w-12 rounded-xl border-slate-200 hover:bg-primary/5 hover:text-primary"><Plus className="h-4 w-4" /></Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skills.map(s => (
                    <Badge key={s} className="bg-slate-100 text-slate-600 border-slate-200 py-1.5 px-3 rounded-lg">
                      {s} <button onClick={() => handleRemoveSkill(s)} className="ml-2 hover:text-red-500"><X className="h-3 w-3" /></button>
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="grid gap-8 md:grid-cols-2 pt-4 border-t border-slate-100">
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5" /> Link to Project
                  </Label>
                  <Select value={projectId} onValueChange={setProjectId}>
                    <SelectTrigger className="h-12 rounded-xl bg-white border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">General History</SelectItem>
                      {projects.map(p => (
                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Visibility</Label>
                  <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/50">
                    <div className="flex items-center gap-2">
                      {isPortfolioWorthy ? <Eye className="h-4 w-4 text-primary" /> : <EyeOff className="h-4 w-4 text-slate-300" />}
                      <span className="text-xs font-bold text-slate-600">{isPortfolioWorthy ? 'Portfolio' : 'Private'}</span>
                    </div>
                    <Switch checked={isPortfolioWorthy} onCheckedChange={setIsPortfolioWorthy} />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-center gap-6 pt-10 border-t border-slate-100">
                <div className="flex gap-2">
                   <div className="relative">
                    <Github className="absolute left-3 top-3.5 h-4 w-4 text-slate-300" />
                    <Input placeholder="GitHub..." value={githubUrl} onChange={e => setGithubUrl(e.target.value)} className="pl-9 h-11 bg-slate-50/50 border-slate-200 rounded-xl text-xs w-32" />
                  </div>
                  <div className="relative">
                    <Globe className="absolute left-3 top-3.5 h-4 w-4 text-slate-300" />
                    <Input placeholder="Live..." value={liveUrl} onChange={e => setLiveUrl(e.target.value)} className="pl-9 h-11 bg-slate-50/50 border-slate-200 rounded-xl text-xs w-32" />
                  </div>
                </div>
                <Button onClick={handleSave} disabled={!content.trim()} className="brand-gradient hover:opacity-90 min-w-[240px] h-14 font-black uppercase tracking-widest text-xs text-white shadow-2xl shadow-indigo-500/30 rounded-2xl">
                  Archive Achievement
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-10">
          {/* VIEW MODE SWITCHER & FILTERS */}
          <section className="space-y-6">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-xl font-black uppercase tracking-tight flex items-center gap-2 text-slate-900">
                  <History className="h-5 w-5 text-slate-400" /> Your Career Story
                </h2>
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  {[
                    { id: 'detailed', icon: LayoutList, label: 'Detailed' },
                    { id: 'compact', icon: List, label: 'Compact' },
                    { id: 'insight', icon: BrainCircuit, label: 'Insight' }
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => setViewMode(mode.id as ViewMode)}
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                        viewMode === mode.id 
                          ? "bg-white text-primary shadow-sm" 
                          : "text-slate-400 hover:text-slate-600"
                      )}
                    >
                      <mode.icon className="h-3 w-3" />
                      <span className="hidden sm:inline">{mode.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* SEARCH & FILTER BAR */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input 
                    placeholder="Search logs, impact, or skills..." 
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="pl-10 h-10 bg-white border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Select value={filterProjectId} onValueChange={setFilterProjectId}>
                    <SelectTrigger className="h-10 text-[10px] font-bold uppercase border-slate-200 bg-white">
                      <div className="flex items-center gap-2 truncate">
                        <Box className="h-3 w-3 shrink-0" />
                        <SelectValue placeholder="Project" />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Projects</SelectItem>
                      {projects.map(p => (
                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="h-10 text-[10px] font-bold uppercase border-slate-200 bg-white">
                      <div className="flex items-center gap-2 truncate">
                        <Filter className="h-3 w-3 shrink-0" />
                        <SelectValue placeholder="Type" />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {['Feature', 'Bug Fix', 'Optimization', 'Strategy', 'Content', 'Research', 'Analytics', 'Community'].map(t => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={filterSkill} onValueChange={setFilterSkill}>
                    <SelectTrigger className="h-10 text-[10px] font-bold uppercase border-slate-200 bg-white">
                      <div className="flex items-center gap-2 truncate">
                        <Tags className="h-3 w-3 shrink-0" />
                        <SelectValue placeholder="Skill" />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Skills</SelectItem>
                      {uniqueSkills.map(skill => (
                        <SelectItem key={skill} value={skill}>{skill}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            
            <div className="space-y-8">
              {loading ? (
                <div className="flex justify-center p-20"><Loader2 className="h-8 w-8 animate-spin text-primary/40" /></div>
              ) : viewMode === 'insight' ? (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <Card className="rounded-[2.5rem] bg-slate-900 text-white border-none shadow-2xl overflow-hidden">
                    <CardContent className="p-8 space-y-8">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <p className="text-[10px] font-black uppercase tracking-widest text-primary/60">Weekly Narrative</p>
                          <h4 className="text-2xl font-black uppercase tracking-tight">Your Professional Story</h4>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={handleGenerateWeeklyIntelligence}
                          disabled={loadingSummary}
                          className="border-white/10 text-white bg-white/5 hover:bg-white/10 font-black uppercase text-[9px] tracking-widest"
                        >
                          {loadingSummary ? <Loader2 className="h-3 w-3 animate-spin mr-1.5" /> : <ZapIcon className="h-3 w-3 mr-1.5" />}
                          Refine Story
                        </Button>
                      </div>

                      {weeklySummary ? (
                        <div className="grid gap-10">
                          <div className="space-y-4">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Primary Focus Distribution</p>
                            <div className="grid gap-4">
                              {weeklySummary.focus.map((f, i) => (
                                <div key={i} className="space-y-2">
                                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-tight">
                                    <span>{f}</span>
                                    <span className="text-primary">{i === 0 ? '60%' : i === 1 ? '30%' : '10%'}</span>
                                  </div>
                                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                    <div className="h-full bg-primary" style={{ width: i === 0 ? '60%' : i === 1 ? '30%' : '10%' }} />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="p-6 rounded-[2rem] bg-primary/10 border border-primary/20 space-y-3">
                            <p className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                              <Trophy className="h-4 w-4" /> Key Achievement
                            </p>
                            <p className="text-xl font-bold leading-tight text-white italic">
                              "{weeklySummary.keyAchievement}"
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                              <p className="text-[9px] font-black text-slate-500 uppercase mb-1">Primary Skill</p>
                              <p className="text-sm font-black text-white uppercase">{weeklySummary.topSkill}</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                              <p className="text-[9px] font-black text-slate-500 uppercase mb-1">Activity Level</p>
                              <p className="text-sm font-black text-white uppercase">{weeklySummary.logsCount} Recorded</p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-12 space-y-4">
                          <BrainCircuit className="h-12 w-12 text-white/10 mx-auto" />
                          <p className="text-sm text-slate-400 italic">Generate your weekly story to see strategic patterns from your updates.</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="space-y-8 animate-in fade-in duration-500">
                  {/* TOP HIGHLIGHTS (PINNED LOGS) */}
                  {importantLogs.length > 0 && (
                    <section className="space-y-6">
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-amber-500">
                        <Pin className="h-3.5 w-3.5" /> Top Highlights
                      </div>
                      <div className="space-y-6">
                        {importantLogs.map(log => renderLogItem(log, true))}
                      </div>
                    </section>
                  )}

                  {/* REST OF THE LOGS */}
                  <section className="space-y-6">
                    {importantLogs.length > 0 && (
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                        <History className="h-3.5 w-3.5" /> Chronological Updates
                      </div>
                    )}
                    <div className="space-y-6">
                      {otherLogs.length > 0 ? (
                        otherLogs.map(log => renderLogItem(log, false))
                      ) : importantLogs.length === 0 ? (
                        <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                          <div className="p-6 rounded-full bg-white inline-block mb-6 shadow-sm">
                            <History className="h-10 w-10 text-slate-200 mx-auto" />
                          </div>
                          <h3 className="text-lg font-black uppercase tracking-tight text-slate-400">
                            {searchTerm || filterProjectId !== "all" || filterType !== "all" || filterSkill !== "all" ? "No matches found" : "History Empty"}
                          </h3>
                          <p className="text-sm text-slate-400 font-medium max-w-xs mx-auto italic px-8">
                            {searchTerm || filterProjectId !== "all" || filterType !== "all" || filterSkill !== "all" 
                              ? "Adjust your filters to find specific updates." 
                              : "Archive your first update to begin building your legacy."}
                          </p>
                          {(searchTerm || filterProjectId !== "all" || filterType !== "all" || filterSkill !== "all") && (
                            <Button 
                              variant="link" 
                              onClick={() => { setSearchTerm(""); setFilterProjectId("all"); setFilterType("all"); setFilterSkill("all"); }}
                              className="mt-4 text-primary font-bold uppercase text-[10px] tracking-widest"
                            >
                              Clear all filters
                            </Button>
                          )}
                        </div>
                      ) : null}
                    </div>
                  </section>
                </div>
              )}
            </div>
          </section>

          <Card className="rounded-[2.5rem] bg-slate-900 text-white p-8 space-y-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-xl"><Sparkles className="h-5 w-5 text-primary" /></div>
              <h3 className="text-xs font-black uppercase tracking-[0.2em]">Career Tip</h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-400 font-medium italic">
              "Promoting an update to a <span className="text-white font-bold">Project</span> helps Resolyn build a deep story for your portfolio and tailored CVs."
            </p>
            <Button asChild variant="link" className="p-0 text-primary h-auto font-bold uppercase text-[10px] tracking-widest">
              <a href="/projects" className="flex items-center gap-2">View Projects <ArrowRight className="h-3 w-3" /></a>
            </Button>
          </Card>
        </div>
      </div>

      {analyzing && (
        <div className="fixed bottom-10 right-10 z-50 bg-white p-6 rounded-[2rem] shadow-2xl border border-primary/20 flex items-center gap-6 animate-in slide-in-from-bottom-10 duration-500 max-w-sm">
          <div className="relative">
            <div className="h-12 w-12 rounded-full border-4 border-slate-100 border-t-primary animate-spin" />
            <Wand2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 text-primary animate-pulse" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-widest text-slate-900">
              {jobStatus === 'pending' ? "Queuing Update" : "Synthesizing AI Story"}
            </p>
            <p className="text-[10px] text-slate-500 font-medium italic">Resolyn is refining your career history...</p>
          </div>
        </div>
      )}
    </div>
  )
}
