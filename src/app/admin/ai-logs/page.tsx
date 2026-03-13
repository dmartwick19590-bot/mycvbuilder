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
  ChevronRight, 
  Terminal, 
  Database,
  Eye,
  Zap
} from "lucide-react"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog"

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
          <CardTitle className="text-lg font-black uppercase tracking-tight">AI Request Explorer</CardTitle>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Forensic Trace History</p>
        </div>
        <div className="flex gap-2">
           <Button variant="outline" size="sm" className="h-9 font-bold"><Search className="h-3 w-3 mr-2" /> Search</Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-slate-100">
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Trace ID</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Model</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Status</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Latency</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Time</TableHead>
              <TableHead className="text-right"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.id} className="group hover:bg-slate-50 border-slate-100">
                <TableCell className="font-mono text-[10px] font-bold text-slate-400">{log.id.slice(0, 13)}...</TableCell>
                <TableCell className="font-bold text-xs">{log.model}</TableCell>
                <TableCell>
                  <Badge className={cn(
                    "uppercase text-[9px] font-black tracking-widest px-2 py-0.5",
                    log.status === 'success' ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200"
                  )}>
                    {log.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs font-black">{log.latency_ms}ms</TableCell>
                <TableCell className="text-xs text-slate-500 font-medium">{new Date(log.created_at).toLocaleString()}</TableCell>
                <TableCell className="text-right">
                  <Dialog>
                    <DialogTrigger asChild>
                       <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-primary"><Eye className="h-4 w-4" /></Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                           <Terminal className="h-4 w-4 text-primary" /> Trace Detail: {log.id.slice(0, 8)}
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-6 pt-4">
                        <div className="grid grid-cols-2 gap-4">
                           <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Metadata</p>
                              <div className="space-y-1">
                                <p className="text-xs font-bold">Model: <span className="text-primary">{log.model}</span></p>
                                <p className="text-xs font-bold">Duration: <span className="text-primary">{log.latency_ms}ms</span></p>
                                <p className="text-xs font-bold">Tokens: <span className="text-primary">{log.prompt_tokens || 'N/A'} in / {log.completion_tokens || 'N/A'} out</span></p>
                              </div>
                           </div>
                           <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">User Context</p>
                              <div className="space-y-1">
                                <p className="text-xs font-bold">User ID: <span className="text-slate-600 truncate block">{log.user_id || 'Guest'}</span></p>
                                <p className="text-xs font-bold">Session IP: <span className="text-slate-600">Trace Verified</span></p>
                              </div>
                           </div>
                        </div>

                        <div className="space-y-2">
                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                             <Database className="h-3 w-3" /> Raw Prompt Context
                           </p>
                           <pre className="p-4 bg-slate-900 text-slate-300 rounded-xl text-[10px] font-mono whitespace-pre-wrap leading-relaxed">
                             {log.prompt_text || "// No prompt recorded for this trace."}
                           </pre>
                        </div>

                        <div className="space-y-2">
                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                             <Zap className="h-3 w-3" /> Model Response Output
                           </p>
                           <pre className="p-4 bg-slate-900 text-green-400 rounded-xl text-[10px] font-mono whitespace-pre-wrap leading-relaxed">
                             {log.response_text || log.error || "// Empty response."}
                           </pre>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ')
}
