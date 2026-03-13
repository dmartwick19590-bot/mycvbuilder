"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { getLogs, saveLog, saveProject } from "@/lib/store"
import { WorkLog } from "@/lib/types"
import { History, Wand2, Loader2, Sparkles } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { aiProjectFormationAndGrouping } from "@/ai/flows/ai-project-formation-and-grouping"

export default function LogsPage() {
  const [content, setContent] = useState("")
  const [logs, setLogs] = useState<WorkLog[]>([])
  const [analyzing, setAnalyzing] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    setLogs(getLogs())
  }, [])

  const handleSave = () => {
    if (!content.trim()) return
    const newLog = saveLog(content)
    setLogs([newLog, ...logs])
    setContent("")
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
        // Just for demo purposes, we auto-save the first suggestion
        const suggestion = result.suggestedProjects[0]
        saveProject({
          name: suggestion.title,
          achievements: suggestion.logEntries,
          role: "Developer",
          techStack: "Detected from logs"
        })

        toast({
          title: "AI Analysis Complete",
          description: `Grouped your logs into "${suggestion.title}". Visit Projects to see details.`,
        })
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
        <h1 className="font-headline text-4xl font-bold tracking-tight">Work Logs</h1>
        <p className="text-muted-foreground">What did you build today? Keep it short, keep it simple.</p>
      </header>

      <Card className="glass-card border-primary/20 bg-primary/5">
        <CardContent className="pt-6 space-y-4">
          <Textarea 
            placeholder="e.g., Built a Supabase auth system for a SaaS dashboard, integrated Next.js middleware..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[120px] bg-background/50 border-white/10"
          />
          <div className="flex justify-end gap-3">
            <Button 
              variant="outline" 
              onClick={handleAnalyze} 
              disabled={analyzing || logs.length === 0}
              className="border-accent/50 text-accent hover:bg-accent/10"
            >
              {analyzing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              Analyze Logs
            </Button>
            <Button onClick={handleSave} className="bg-primary hover:bg-primary/90">
              Save Log
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <h2 className="font-headline text-2xl font-semibold flex items-center gap-2">
          <History className="h-5 w-5 text-muted-foreground" />
          History
        </h2>
        
        <div className="space-y-4">
          {logs.map((log) => (
            <Card key={log.id} className="glass-card hover:bg-white/5 transition-colors">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-medium text-muted-foreground px-2 py-1 bg-secondary rounded-full">
                    {new Date(log.createdAt).toLocaleDateString(undefined, { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </span>
                </div>
                <p className="text-sm leading-relaxed">{log.content}</p>
              </CardContent>
            </Card>
          ))}
          {logs.length === 0 && (
            <div className="text-center py-20 border-2 border-dashed border-border rounded-xl">
              <p className="text-muted-foreground">No logs captured yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
