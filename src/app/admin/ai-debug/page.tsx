"use client"

import { useState, useEffect } from "react"
import { getAiStats } from "@/lib/observability"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Loader2, 
  Search, 
  Activity, 
  Zap, 
  Clock, 
  ShieldAlert,
  ArrowRight,
  Terminal,
  Database
} from "lucide-react"
import { cn } from "@/lib/utils"

export default function AiDebugPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchLogs = async () => {
    setLoading(true)
    const data = await getAiStats()
    if (data) setLogs(data.recent)
    setLoading(false)
  }

  useEffect(() => {
    fetchLogs()
  }, [])

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-xs font-black uppercase tracking-widest text-slate-400">Syncing Forensic Traces...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">AI Debug Console</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Live Pipeline Tracing & Quota Visibility</p>
        </div>
        <Button onClick={fetchLogs} variant="outline" className="font-bold h-10">
          <Zap className="h-4 w-4 mr-2 text-amber-500" /> Refresh Traces
        </Button>
      </header>

      {/* Quota Insight Card */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="shadow-none border-slate-200 bg-white">
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Volume (24h)</CardDescription>
            <CardTitle className="text-3xl font-black">{logs.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <Activity className="h-3 w-3 text-indigo-500" /> Request Throughput
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-none border-slate-200 bg-white">
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Health Status</CardDescription>
            <CardTitle className={cn(
              "text-3xl font-black",
              logs.filter(l => l.status === 'error').length > 0 ? "text-red-500" : "text-green-500"
            )}>
              {logs.filter(l => l.status === 'error').length > 0 ? "Faults Detected" : "Stable"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <ShieldAlert className="h-3 w-3 text-red-500" /> Pipeline Reliability
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-none border-slate-200 bg-indigo-50 border-indigo-100">
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Quota Visibility</CardDescription>
            <CardTitle className="text-3xl font-black text-indigo-900">
              {logs.some(l => l.error?.includes('429') || l.error?.includes('quota')) ? "QUOTA_EXHAUSTED" : "AVAILABLE"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-[10px] text-indigo-400 font-bold uppercase">Check for quota_limit=0 in errors</p>
          </CardContent>
        </Card>
      </div>

      {/* Trace Table */}
      <Card className="shadow-none border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between pb-6">
          <CardTitle className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
            <Terminal className="h-5 w-5 text-primary" /> Forensic Trace Pipeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-slate-100 bg-slate-50/50">
                <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400 w-[150px]">Trace ID</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Model</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Latency</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Status</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Error Signature</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log.id} className="group hover:bg-slate-50 border-slate-100 transition-colors">
                  <TableCell className="font-mono text-[10px] text-slate-400 uppercase font-black">
                    {log.id.slice(0, 12)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] font-black uppercase border-slate-200 bg-white">
                      {log.model.replace('googleai/', '')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs font-black">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3 w-3 text-amber-500" />
                      {log.latency_ms}ms
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={cn(
                      "uppercase text-[9px] font-black tracking-widest px-2 py-0.5",
                      log.status === 'success' ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200"
                    )}>
                      {log.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-[300px]">
                    {log.error ? (
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-red-600 line-clamp-1">{log.error}</p>
                        {log.error.includes('429') && <span className="text-[8px] px-1 bg-red-50 text-red-500 font-black rounded uppercase">Quota Reached</span>}
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-300 italic font-medium">Clear response</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {logs.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-24 text-slate-400 italic font-medium">
                    No forensic traces captured. Trigger an AI task to generate telemetry.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Visual Pipeline Help */}
      <section className="bg-slate-900 rounded-[2rem] p-10 text-white space-y-8">
        <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
          <Database className="h-6 w-6 text-primary" /> Pipeline Trace Architecture
        </h2>
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-4">
          <PipelineStep label="User Click" description="UI Trigger" />
          <ArrowRight className="hidden md:block h-4 w-4 text-slate-700" />
          <PipelineStep label="Server Action" description="Job Enqueued" />
          <ArrowRight className="hidden md:block h-4 w-4 text-slate-700" />
          <PipelineStep label="Gateway Lock" description="Cache Check" />
          <ArrowRight className="hidden md:block h-4 w-4 text-slate-700" />
          <PipelineStep label="Gemini API" description="Execution" highlight />
          <ArrowRight className="hidden md:block h-4 w-4 text-slate-700" />
          <PipelineStep label="Persistence" description="DB Update" />
        </div>
      </section>
    </div>
  )
}

function PipelineStep({ label, description, highlight }: { label: string, description: string, highlight?: boolean }) {
  return (
    <div className={cn(
      "flex flex-col items-center gap-2 p-6 rounded-2xl border text-center w-full md:w-40 transition-all",
      highlight ? "bg-primary/10 border-primary/30" : "bg-white/5 border-white/10"
    )}>
      <p className={cn("text-xs font-black uppercase tracking-widest", highlight ? "text-primary" : "text-slate-200")}>{label}</p>
      <p className="text-[9px] font-bold text-slate-500 uppercase">{description}</p>
    </div>
  )
}
