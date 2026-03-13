"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { getLogs, saveLog, getProjects } from "@/lib/store"
import { WorkLog, Project } from "@/lib/types"
import { History, Wand2, Loader2, Sparkles, Plus, X, Github, Globe } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { aiProjectFormationAndGrouping } from "@/ai/flows/ai-project-formation-and-grouping"

export default function LogsPage() {
  const [content, setContent] = useState("")
  const [projectId, setProjectId] = useState<string>("none")
  const [techInput, setTechInput] = useState("")
  const [technologies, setTechnologies] = useState<string[]>([])
  const [githubUrl, setGithubUrl] = useState("")
  const [liveUrl, setLiveUrl] = useState("")
  
  const [logs, setLogs] = useState<WorkLog[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [analyzing, setAnalyzing] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    setLogs(getLogs())
    setProjects(getProjects())
  }, [])

  const handleAddTech = () => {
    if (techInput.trim() && !technologies.includes(techInput.trim())) {
      setTechnologies([...technologies, techInput.trim()])
      setTechInput("")
    }
  }

  const handleRemoveTech = (tech: string) => {
    setTechnologies(technologies.filter(t => t !== tech))
  }

  const handleSave = () => {
    if (!content.trim()) {
      toast({
        title: "Content required",
        description: "Please describe what you worked on.",
        variant: "destructive"
      })
      return
    }

    const newLog = saveLog({
      content,
      projectId: projectId === "none" ? undefined : projectId,
      technologies,
      githubUrl: githubUrl || undefined,
      liveUrl: liveUrl || undefined,
    })

    setLogs([newLog, ...logs])
    
    // Reset form
    setContent("")
    setProjectId("none")
    setTechnologies([])
    setGithubUrl("")
    setLiveUrl("")
    
    toast({
      title: "Log captured",
      description: "Your daily work has been stored.",
    })
  }

  const handleAnalyze = async () => {
    if (logs.length < 3) {
      toast({
        title: "More data needed",
        description: "Please add at least 3 logs before running the analyzer.",
        variant: "destructive"
      })
      return
    }

    setAnalyzing(true)
    try {
      const result = await aiProjectFormationAndGrouping({
        workLogs: logs.map(l => l.content)
      })

      if (result.suggestedProjects.length > 0) {
        toast({
          title: "AI Analysis Complete",
          description: `Identified ${result.suggestedProjects.length} potential projects.`,
        })
        // In a real app, we'd show a modal to confirm/edit suggestions
      }
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Something went wrong with the AI analysis.",
        variant: "destructive"
      })
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <div className="container mx-auto max-w-4xl p-6 space-y-12">
      <header>
        <h1 className="font-headline text-4xl font-bold tracking-tight">Add Work Log</h1>
        <p className="text-muted-foreground">The heart of your professional legacy. Keep it simple.</p>
      </header>

      <Card className="glass-card border-primary/20 bg-primary/5 overflow-hidden">
        <CardContent className="pt-8 space-y-8">
          {/* Main Description */}
          <div className="space-y-3">
            <Label htmlFor="content" className="text-lg font-bold">What did you work on today?</Label>
            <Textarea 
              id="content"
              placeholder="e.g., Fixed Supabase OAuth refresh token bug, built contractor loyalty dashboard..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[140px] bg-background/50 border-white/10 text-lg leading-relaxed focus:border-primary/50 transition-colors"
            />
            <p className="text-xs text-muted-foreground italic">AI will transform these raw notes into professional bullet points later.</p>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {/* Project Selection */}
            <div className="space-y-3">
              <Label className="font-bold">Project (optional)</Label>
              <Select value={projectId} onValueChange={setProjectId}>
                <SelectTrigger className="bg-background/50 border-white/10 h-12">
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

            {/* Technologies */}
            <div className="space-y-3">
              <Label className="font-bold">Technologies used</Label>
              <div className="flex gap-2">
                <Input 
                  placeholder="e.g., Next.js" 
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTech()}
                  className="bg-background/50 border-white/10 h-12"
                />
                <Button variant="outline" onClick={handleAddTech} className="h-12 border-white/10">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 min-h-[32px]">
                {technologies.map(tech => (
                  <Badge key={tech} className="bg-primary/20 text-primary border-primary/30 py-1 pl-3 pr-2 flex items-center gap-1 group">
                    {tech}
                    <button onClick={() => handleRemoveTech(tech)} className="hover:text-foreground transition-colors">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="space-y-4 pt-4 border-t border-white/5">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Links</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Github className="h-3 w-3" /> Github
                </div>
                <Input 
                  placeholder="https://github.com/..." 
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  className="bg-background/50 border-white/10"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Globe className="h-3 w-3" /> Live site
                </div>
                <Input 
                  placeholder="https://..." 
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  className="bg-background/50 border-white/10"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4">
            <Button 
              variant="ghost" 
              onClick={handleAnalyze} 
              disabled={analyzing || logs.length === 0}
              className="text-accent hover:bg-accent/10"
            >
              {analyzing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              Analyze History
            </Button>
            <Button onClick={handleSave} size="lg" className="bg-primary hover:bg-primary/90 min-w-[160px] font-bold">
              Save Work Log
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-2xl font-semibold flex items-center gap-2">
            <History className="h-5 w-5 text-muted-foreground" />
            History
          </h2>
        </div>
        
        <div className="space-y-4">
          {logs.map((log) => (
            <Card key={log.id} className="glass-card hover:bg-white/5 transition-colors group">
              <CardContent className="p-5 flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <div className="flex gap-2 items-center">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary/70 bg-primary/5 px-2 py-1 rounded">
                      {new Date(log.createdAt).toLocaleDateString(undefined, { 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </span>
                    {log.projectId && (
                      <span className="text-[10px] font-bold uppercase tracking-widest text-accent/70 bg-accent/5 px-2 py-1 rounded">
                        {projects.find(p => p.id === log.projectId)?.name || "Project"}
                      </span>
                    )}
                  </div>
                </div>
                
                <p className="text-sm leading-relaxed text-foreground/90">{log.content}</p>
                
                {(log.technologies?.length || log.githubUrl || log.liveUrl) && (
                  <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-white/5">
                    {log.technologies && log.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {log.technologies.map(t => (
                          <span key={t} className="text-[9px] font-medium text-muted-foreground px-1.5 py-0.5 bg-secondary rounded">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-3">
                      {log.githubUrl && <a href={log.githubUrl} target="_blank" className="text-muted-foreground hover:text-foreground transition-colors"><Github className="h-3.5 w-3.5" /></a>}
                      {log.liveUrl && <a href={log.liveUrl} target="_blank" className="text-muted-foreground hover:text-foreground transition-colors"><Globe className="h-3.5 w-3.5" /></a>}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
          {logs.length === 0 && (
            <div className="text-center py-20 border-2 border-dashed border-border rounded-xl opacity-50">
              <p className="text-muted-foreground">Your work journal starts here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
