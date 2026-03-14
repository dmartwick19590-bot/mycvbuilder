"use client"

import { useState, useEffect } from "react"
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
  Activity, 
  Zap, 
  Clock, 
  ShieldAlert,
  ArrowRight,
  Terminal,
  Database,
  Cpu,
  History,
  AlertTriangle,
  RefreshCcw,
  Search
} from "lucide-react"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { createPagesBrowserClient } from "@supabase/auth-helpers-nextjs"

export default function AiDebugPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createPagesBrowserClient()

  const fetchLogs = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('debug_ai_requests')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)
    
    if (data) setLogs(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchLogs()
  }, [])

  const quotaIssues = logs.filter(l => l.quota_limit === 0 || l.error_message?.includes('quota')).length

  return (
    <div className="space-y-8 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">AI Pipeline Debugger</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Forensic Trace & Quota Visibility</p>
        </div>
        <Button onClick={fetchLogs} variant="outline" className="font-bold h-10 border-slate-200">
          <RefreshCcw className={cn("h-4 w-4 mr-2 text-indigo-500", loading && "animate-spin")} /> Refresh Traces
        </Button>
      </header>

      {/* Quota Insight Card */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="shadow-none border-slate-200 bg-white">
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Volume (Recent)</CardDescription>
            <CardTitle className="text-3xl font-black">{logs.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <Activity className="h-3 w-3 text-indigo-500" /> Trace Throughput
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-none border-slate-200 bg-white">
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">System Errors</CardDescription>
            <CardTitle className={cn(
              "text-3xl font-black",
              logs.some(l => l.status === 'failed') ? "text-red-500" : "text-green-500"
            )}>
              {logs.filter(l => l.status === 'failed').length} Faults
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <ShieldAlert className="h-3 w-3 text-red-500" /> Pipeline Failures
            </div>
          </CardContent>
        </Card>

        <Card className={cn(
          "shadow-none border-slate-200",
          quotaIssues > 0 ? "bg-red-50 border-red-100" : "bg-indigo-50 border-indigo-100"
        )}>
          <CardHeader className="pb-2">
            <CardDescription className={cn(
              "text-[10px] font-black uppercase tracking-widest",
              quotaIssues > 0 ? "text-red-400" : "text-indigo-400"
            )}>Quota Status</CardDescription>
            <CardTitle className={cn(
              "text-2xl font-black",
              quotaIssues > 0 ? "text-red-900" : "text-indigo-900"
            )}>
              {quotaIssues > 0 ? "QUOTA_EXHAUSTED" : "AVAILABLE"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={cn(
              "text-[10px] font-bold uppercase",
              quotaIssues > 0 ? "text-red-400" : "text-indigo-400"
            )}>
              {quotaIssues > 0 ? `${quotaIssues} instances of quota_limit=0` : "No project setup issues detected"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Trace Table */}
      <Card className="shadow-none border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between pb-6">
          <CardTitle className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
            <Terminal className="h-5 w-5 text-primary" /> Trace History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading && logs.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center gap-4">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">Syncing Forensic Traces...</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-slate-100 bg-slate-50/50">
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Task</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Model</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Latency</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Status</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tokens (I/O)</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id} className="group hover:bg-slate-50 border-slate-100 transition-colors">
                    <TableCell className="font-bold text-xs">
                      {log.task || "Unknown Task"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] font-black uppercase border-slate-200 bg-white">
                        {log.model}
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
                    <TableCell className="text-xs font-mono text-slate-500">
                      {log.input_tokens || 0} / {log.output_tokens || 0}
                    </TableCell>
                    <TableCell className="text-right">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-primary">
                            <Search className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl rounded-3xl">
                          <DialogHeader>
                            <DialogTitle className="text-xl font-black uppercase tracking-tight">Forensic Trace Detail</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-6 pt-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</p>
                                <p className={cn("text-xs font-black uppercase", log.status === 'success' ? "text-green-600" : "text-red-600")}>{log.status}</p>
                              </div>
                              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Retry Count</p>
                                <p className="text-xs font-black">{log.retry_count || 0}</p>
                              </div>
                            </div>

                            {log.error_message && (
                              <div className="space-y-2">
                                <h4 className="text-[10px] font-black text-red-500 uppercase tracking-widest flex items-center gap-2">
                                  <AlertTriangle className="h-3 w-3" /> Error Payload
                                </h4>
                                <pre className="p-4 bg-red-50 text-red-700 rounded-xl text-[11px] font-mono border border-red-100 whitespace-pre-wrap">
                                  {log.error_message}
                                </pre>
                              </div>
                            )}

                            <div className="space-y-4">
                              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <History className="h-3 w-3" /> Pipeline Trace Steps
                              </h4>
                              <div className="space-y-2">
                                {log.trace_steps?.map((step: any, i: number) => (
                                  <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 text-[11px]">
                                    <span className="font-black text-slate-600 uppercase tracking-widest">{step.step}</span>
                                    <span className="font-mono text-slate-400">{new Date(step.time).toLocaleTimeString()}</span>
                                  </div>
                                ))}
                                {(!log.trace_steps || log.trace_steps.length === 0) && (
                                  <p className="text-xs text-slate-400 italic">No granular steps recorded for this trace.</p>
                                )}
                              </div>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
                {logs.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-24 text-slate-400 italic font-medium">
                      No forensic traces captured. Trigger an AI task to generate telemetry.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Pipeline Help */}
      <section className="bg-slate-900 rounded-[2rem] p-10 text-white space-y-8">
        <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
          <Database className="h-6 w-6 text-primary" /> Trace Architecture
        </h2>
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-4 overflow-hidden">
          <Step label="UI Trigger" desc="User Click" />
          <ArrowRight className="hidden md:block h-4 w-4 text-slate-700" />
          <Step label="Action" desc="Server Init" />
          <ArrowRight className="hidden md:block h-4 w-4 text-slate-700" />
          <Step label="Controller" desc="Cache Check" />
          <ArrowRight className="hidden md:block h-4 w-4 text-slate-700" />
          <Step label="Gateway" desc="Gemini API" highlight />
          <ArrowRight className="hidden md:block h-4 w-4 text-slate-700" />
          <Step label="Return" desc="Persistence" />
        </div>
      </section>
    </div>
  )
}

function Step({ label, desc, highlight }: { label: string, desc: string, highlight?: boolean }) {
  return (
    <div className={cn(
      "flex flex-col items-center gap-2 p-6 rounded-2xl border text-center w-full md:w-40",
      highlight ? "bg-primary/10 border-primary/30 shadow-[0_0_20px_rgba(79,70,229,0.2)]" : "bg-white/5 border-white/10"
    )}>
      <p className={cn("text-xs font-black uppercase tracking-widest", highlight ? "text-primary" : "text-slate-200")}>{label}</p>
      <p className="text-[9px] font-bold text-slate-500 uppercase">{desc}</p>
    </div>
  )
}
