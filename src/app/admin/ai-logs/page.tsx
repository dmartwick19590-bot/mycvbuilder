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
  Clock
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
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Forensic Request History</p>
        </div>
        <div className="flex gap-2">
           <Button variant="outline" size="sm" className="h-9 font-bold"><Search className="h-3 w-3 mr-2" /> Filter Logs</Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-slate-100 bg-slate-50/50">
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">User</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Model</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Latency</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Status</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Created</TableHead>
              <TableHead className="text-right"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.id} className="group hover:bg-slate-50 border-slate-100 transition-colors">
                <TableCell className="font-medium text-xs">
                  <div className="flex items-center gap-2">
                    <UserIcon className="h-3 w-3 text-slate-300" />
                    <span className="truncate max-w-[120px] text-slate-500">{log.user_id ? log.user_id.slice(0, 8) : 'Guest'}</span>
                  </div>
                </TableCell>
                <TableCell className="font-bold text-xs">
                  <Badge variant="outline" className="text-[10px] bg-white">{log.model}</Badge>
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
                <TableCell className="text-[10px] text-slate-500 font-bold uppercase tabular-nums">
                  {new Date(log.created_at).toLocaleDateString()} {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </TableCell>
                <TableCell className="text-right">
                  <Dialog>
                    <DialogTrigger asChild>
                       <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-primary transition-all">
                        <Eye className="h-4 w-4" />
                       </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto rounded-3xl border-none shadow-2xl">
                      <DialogHeader className="pb-4 border-b">
                        <DialogTitle className="flex items-center gap-3 text-xl font-black uppercase tracking-tight">
                           <div className="p-2 bg-primary/10 rounded-xl">
                            <Terminal className="h-5 w-5 text-primary" />
                           </div>
                           Trace Detail: {log.id.slice(0, 8)}
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-8 pt-6">
                        <div className="grid grid-cols-3 gap-6">
                           <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">System Metadata</p>
                              <div className="space-y-2">
                                <p className="text-xs font-bold flex justify-between">Model: <span className="text-primary font-black">{log.model}</span></p>
                                <p className="text-xs font-bold flex justify-between">Latency: <span className="text-amber-600 font-black">{log.latency_ms}ms</span></p>
                                <p className="text-xs font-bold flex justify-between">Status: <span className={cn("font-black uppercase tracking-tighter", log.status === 'success' ? 'text-green-600' : 'text-red-600')}>{log.status}</span></p>
                              </div>
                           </div>
                           <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Token Usage</p>
                              <div className="space-y-2">
                                <p className="text-xs font-bold flex justify-between">Input: <span className="text-slate-600">{log.prompt_tokens || '---'}</span></p>
                                <p className="text-xs font-bold flex justify-between">Output: <span className="text-slate-600">{log.completion_tokens || '---'}</span></p>
                                <p className="text-xs font-bold flex justify-between">Total: <span className="text-primary font-black">{(log.prompt_tokens || 0) + (log.completion_tokens || 0) || '---'}</span></p>
                              </div>
                           </div>
                           <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Context</p>
                              <div className="space-y-2">
                                <p className="text-xs font-bold truncate">User ID: <span className="text-slate-500 font-mono">{log.user_id || 'Guest'}</span></p>
                                <p className="text-xs font-bold">Region: <span className="text-slate-500">Global Cluster</span></p>
                              </div>
                           </div>
                        </div>

                        {log.error && (
                          <div className="space-y-3">
                            <p className="text-[10px] font-black text-red-500 uppercase tracking-widest flex items-center gap-2">
                               <Zap className="h-3.5 w-3.5" /> Fault Message
                            </p>
                            <pre className="p-5 bg-red-50 text-red-700 rounded-2xl text-[11px] font-mono border border-red-100 whitespace-pre-wrap">
                              {log.error}
                            </pre>
                          </div>
                        )}

                        <div className="space-y-3">
                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                             <Database className="h-3.5 w-3.5" /> Raw Prompt Input
                           </p>
                           <div className="relative group">
                            <pre className="p-6 bg-slate-900 text-slate-300 rounded-2xl text-[11px] font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto">
                              {log.prompt_text || "// No input content recorded for this trace."}
                            </pre>
                           </div>
                        </div>

                        <div className="space-y-3">
                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                             <Zap className="h-3.5 w-3.5 text-primary" /> Model Response Output
                           </p>
                           <pre className="p-6 bg-slate-900 text-green-400 rounded-2xl text-[11px] font-mono whitespace-pre-wrap leading-relaxed border-l-4 border-l-primary/30">
                             {log.response_text || "// No response payload recorded."}
                           </pre>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </TableCell>
              </TableRow>
            ))}
            {logs.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-24 text-slate-400 italic">
                  No AI traces have been captured yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
