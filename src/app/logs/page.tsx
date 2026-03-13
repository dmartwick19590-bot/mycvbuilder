"use client"

import { useState, useEffect } from "react"
import { useSupabaseClient } from "@supabase/auth-helpers-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { getLogs, saveLog, getProjects } from "@/lib/store"
import { WorkLog, Project } from "@/lib/types"
import { History, Wand2, Loader2, Sparkles, Plus, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { aiProjectFormationAndGrouping } from "@/ai/flows/ai-project-formation-and-grouping"

export default function LogsPage() {
  const supabase = useSupabaseClient()
  const [content, setContent] = useState("")
  const [projectId, setProjectId] = useState<string>("none")
  const [techInput, setTechInput] = useState("")
  const [technologies, setTechnologies] = useState<string[]>([])
  const [githubUrl, setGithubUrl] = useState("")
  const [liveUrl, setLiveUrl] = useState("")
  
  const [logs, setLogs] = useState<WorkLog[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const { toast } = useToast()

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
    }
  }, [supabase])

  const handleAddTech = () => {
    if (techInput.trim() && !technologies.includes(techInput.trim())) {
      setTechnologies([...technologies, techInput.trim()])
      setTechInput("")
    }
  }

  const handleRemoveTech = (tech: string) => {
    setTechnologies(technologies.filter(t => t !== tech))
  }

  const handleSave = async () => {
    if (!content.trim()) {
      toast({ title: "Content required", variant: "destructive" })
      return
    }

    try {
      await saveLog({
        content,
        projectId: projectId === "none" ? undefined : projectId,
        technologies,
        githubUrl: githubUrl || undefined,
        liveUrl: liveUrl || undefined,
      })
      
      setContent("")
      setProjectId("none")
      setTechnologies([])
      setGithubUrl("")
      setLiveUrl("")
      
      toast({ title: "Log captured" })
    } catch (error) {
      toast({ title: "Failed to save log", variant: "destructive" })
    }
  }

  const handleAnalyze = async () => {
    if (logs.length < 3) {
      toast({ title: "More data needed", variant: "destructive" })
      return
    }

    setAnalyzing(true)
    try {
      await aiProjectFormationAndGrouping({
        workLogs: logs.map(l => l.content)
      })
      toast({ title: "AI Analysis Complete" })
    } catch (error) {
      toast({ title: "Analysis Failed", variant: "destructive" })
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <div className="container mx-auto max-w-4xl p-6 space-y-12">
      <header>
        <h1 className="font-headline text-4xl font-bold tracking-tight">Add Work Log</h1>
        <p className="text-muted-foreground">The heart of your professional legacy. Persistence is powered by Firebase.</p>
      </header>

      <Card className="glass-card bg-primary/5 overflow-hidden">
        <CardContent className="pt-8 space-y-8">
          <div className="space-y-3">
            <Label htmlFor="content" className="text-lg font-bold">What did you work on today?</Label>
            <Textarea 
              id="content"
              placeholder="e.g., Fixed Firebase Auth session persistence bug..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[140px] bg-background text-lg leading-relaxed"
            />
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-3">
              <Label className="font-bold">Project (optional)</Label>
              <Select value={projectId} onValueChange={setProjectId}>
                <SelectTrigger className="bg-background h-12">
                  <SelectValue placeholder="Select Project" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Project / General Work</SelectItem>
                  {projects.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label className="font-bold">Technologies used</Label>
              <div className="flex gap-2">
                <Input 
                  placeholder="e.g., Next.js" 
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTech()}
                  className="bg-background h-12"
                />
                <Button variant="outline" onClick={handleAddTech} className="h-12">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {technologies.map(tech => (
                  <Badge key={tech} className="bg-primary/10 text-primary border-primary/20">
                    {tech}
                    <button onClick={() => handleRemoveTech(tech)} className="ml-2 hover:text-foreground">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4">
            <Button variant="ghost" onClick={handleAnalyze} disabled={analyzing || logs.length === 0} className="text-accent hover:bg-accent/10">
              {analyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              Analyze History
            </Button>
            <Button onClick={handleSave} size="lg" className="bg-primary hover:bg-primary/90 min-w-[160px] font-bold text-white">
              Save Work Log
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <h2 className="font-headline text-2xl font-semibold flex items-center gap-2">
          <History className="h-5 w-5 text-muted-foreground" />
          History (Real-time)
        </h2>
        
        <div className="space-y-4">
          {loading ? (
            <div className="flex justify-center p-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
          ) : logs.length > 0 ? (
            logs.map((log) => (
              <Card key={log.id} className="glass-card hover:bg-accent/5 transition-colors">
                <CardContent className="p-5 flex flex-col gap-4">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary/70 bg-primary/5 px-2 py-1 rounded">
                      {new Date(log.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground/90">{log.content}</p>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-12 text-muted-foreground italic">No logs captured yet.</div>
          )}
        </div>
      </div>
    </div>
  )
}