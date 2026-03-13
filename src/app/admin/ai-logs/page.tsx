"use client"

import { useState, useEffect } from "react"
import { getAiStats } from "@/lib/observability"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
  Terminal, 
  Database,
  Eye,
  Zap,
  User as UserIcon,
  Clock,
  Sparkles,
  Layers,
  Code
} from "lucide-react"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

export default function AiLogsPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLogs = async () => {
      const data = await getAiStats()
      if (data) setLogs(data.recent)
      setLoading(false)
    }
    fetchLogs()
  }, [])

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <Card className="shadow-none border-slate-200">
      <CardHeader className="flex flex-row items-center justify-between pb-6">
        <div>
          <CardTitle className="text-lg font-black uppercase tracking-tight">AI Trace Inspector</CardTitle>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Forensic Request History & Prompt Debugging</p>
        </div>
        <div className="flex gap-2">
           <Button variant="outline" size="sm" className="h-9 font-bold"><Search className="h-3 w-3 mr-2" /> Filter Traces</Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-slate-100 bg-slate-50/50">
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Trace ID</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">User Context</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Model</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Latency</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Status</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.id} className="group hover:bg-slate-50 border-slate-100 transition-colors">
                <TableCell className="font-mono text-[10px] text-slate-400 uppercase font-black">
                  {log.id.slice(0, 8)}
                </TableCell>
                <TableCell className="font-medium text-xs">
                  <div className="flex items-center gap-2">
                    <UserIcon className="h-3 w-3 text-slate-300" />
                    <span className="truncate max-w-[120px] text-slate-500 font-mono uppercase text-[10px]">
                      {log.user_id ? log.user_id.slice(0, 12) : 'ANONYMOUS'}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="font-bold text-xs">
                  <Badge variant="outline" className="text-[10px] bg-white font-black uppercase border-slate-200">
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
                <TableCell className="text-right">
                  <Dialog>
                    <DialogTrigger asChild>
                       <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-primary transition-all">
                        <Eye className="h-4 w-4" />
                       </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto rounded-3xl border-none shadow-2xl p-0">
                      <div className="bg-primary/5 p-8 border-b border-primary/10">
                        <DialogHeader>
                          <div className="flex items-center justify-between mb-2">
                             <div className="flex items-center gap-3">
                                <div className="p-3 bg-primary/10 rounded-2xl">
                                  <Code className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                  <DialogTitle className="text-2xl font-black uppercase tracking-tight">Trace Inspector</DialogTitle>
                                  <p className="text-xs font-bold text-primary/60 uppercase tracking-widest">Forensic AI Payload Analysis</p>
                                </div>
                             </div>
                             <Badge className={cn(
                               "uppercase font-black text-[10px] px-3 py-1",
                               log.status === 'success' ? "bg-green-500" : "bg-red-500"
                             )}>
                               {log.status}
                             </Badge>
                          </div>
                        </DialogHeader>
                      </div>

                      <div className="p-8 space-y-10">
                        {/* Summary Metadata */}
                        <div className="grid grid-cols-4 gap-4">
                           <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Model ID</p>
                              <p className="text-xs font-black text-slate-900">{log.model}</p>
                           </div>
                           <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Latency</p>
                              <p className="text-xs font-black text-amber-600">{log.latency_ms}ms</p>
                           </div>
                           <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tokens (I/O)</p>
                              <p className="text-xs font-black text-slate-900">
                                {log.prompt_tokens || '---'} / {log.completion_tokens || '---'}
                              </p>
                           </div>
                           <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Timestamp</p>
                              <p className="text-xs font-black text-slate-900">{new Date(log.created_at).toLocaleTimeString()}</p>
                           </div>
                        </div>

                        {log.error && (
                          <div className="space-y-3">
                            <h4 className="text-[10px] font-black text-red-500 uppercase tracking-[0.2em] flex items-center gap-2">
                               <Zap className="h-3.5 w-3.5" /> Fault Payload
                            </h4>
                            <pre className="p-6 bg-red-50 text-red-700 rounded-3xl text-[11px] font-mono border border-red-100 whitespace-pre-wrap leading-relaxed">
                              {log.error}
                            </pre>
                          </div>
                        )}

                        <div className="grid lg:grid-cols-2 gap-8">
                           {/* Prompt Inspector */}
                           <div className="space-y-4">
                              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Terminal className="h-3.5 w-3.5" /> Rendered Prompt
                              </h4>
                              <div className="relative">
                                <pre className="p-6 bg-slate-900 text-slate-300 rounded-3xl text-[11px] font-mono whitespace-pre-wrap leading-relaxed h-[400px] overflow-y-auto custom-scrollbar border border-slate-800">
                                  {log.prompt_text || "// No input capture for this trace."}
                                </pre>
                                <div className="absolute top-4 right-4 p-2 bg-slate-800 rounded-lg">
                                  <Layers className="h-3 w-3 text-slate-500" />
                                </div>
                              </div>
                           </div>

                           {/* Response Inspector */}
                           <div className="space-y-4">
                              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Sparkles className="h-3.5 w-3.5 text-primary" /> Model Response
                              </h4>
                              <div className="relative">
                                <pre className="p-6 bg-slate-900 text-green-400 rounded-3xl text-[11px] font-mono whitespace-pre-wrap leading-relaxed h-[400px] overflow-y-auto custom-scrollbar border border-primary/20">
                                  {log.response_text || "// No response payload recorded."}
                                </pre>
                                <div className="absolute top-4 right-4 p-2 bg-slate-800 rounded-lg">
                                  <Database className="h-3 w-3 text-slate-500" />
                                </div>
                              </div>
                           </div>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </TableCell>
              </TableRow>
            ))}
            {logs.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-24 text-slate-400 italic font-medium">
                  No forensic traces have been captured yet. Run an optimization to generate telemetry.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}