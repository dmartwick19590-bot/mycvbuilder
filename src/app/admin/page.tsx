"use client"

import { useState, useEffect } from "react"
import { getAiStats, getAiErrors, getServerLogs } from "@/lib/observability"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, Activity, AlertTriangle, History, Zap, CheckCircle2, Clock, ShieldAlert, User, LayoutGrid } from "lucide-react"
import { createPagesBrowserClient } from "@supabase/auth-helpers-nextjs"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

export default function AdminPage() {
  const [stats, setStats] = useState<any>(null)
  const [errors, setErrors] = useState<any[]>([])
  const [serverLogs, setServerLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createPagesBrowserClient()

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [aiStats, aiErrors, logs] = await Promise.all([
          getAiStats(),
          getAiErrors(),
          getServerLogs()
        ])
        
        setStats(aiStats)
        setErrors(aiErrors)
        setServerLogs(logs || [])
      } catch (err) {
        console.error("Failed to fetch admin data", err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [supabase])

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-xs font-black uppercase tracking-widest text-slate-400">Loading System Telemetry...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-12 pb-20">
      <header className="space-y-1">
        <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">System Overview</h1>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Global platform performance & tracing</p>
      </header>

      {/* 1. System Health */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
           <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
             <ShieldAlert className="h-4 w-4 text-primary" /> System Health
           </h2>
           <Badge variant="outline" className="border-green-100 bg-green-50 text-green-700 text-[10px] font-black uppercase tracking-widest">
             <div className="h-1.5 w-1.5 rounded-full bg-green-500 mr-2 animate-pulse" />
             Active
           </Badge>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="shadow-none border-slate-200">
            <CardHeader className="pb-2">
              <CardDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">AI Requests (24h)</CardDescription>
              <CardTitle className="text-3xl font-black">{stats?.total || 0}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <Zap className="h-3 w-3 text-indigo-500" /> Operational Volume
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-none border-slate-200">
            <CardHeader className="pb-2">
              <CardDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Success Rate</CardDescription>
              <CardTitle className="text-3xl font-black">{Math.round(stats?.successRate || 0)}%</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
               <Progress value={stats?.successRate} className="h-1.5 bg-slate-100" />
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pipeline Reliability</p>
            </CardContent>
          </Card>
          <Card className="shadow-none border-slate-200">
            <CardHeader className="pb-2">
              <CardDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Latency</CardDescription>
              <CardTitle className="text-3xl font-black">{stats?.avgLatency || 0}ms</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <Clock className="h-3 w-3 text-amber-500" /> Mean response time
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <div className="grid gap-12 lg:grid-cols-2">
        {/* 2. Recent Errors */}
        <section className="space-y-6">
          <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-500" /> Recent Errors
          </h2>
          <Card className="shadow-none border-slate-200 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent bg-slate-50">
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Fault Type</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Message</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-right">Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {errors.slice(0, 5).map((err) => (
                  <TableRow key={err.id} className="hover:bg-slate-50 border-slate-100">
                    <TableCell>
                      <Badge variant="outline" className="uppercase text-[9px] font-black tracking-widest border-red-100 bg-red-50 text-red-700">
                        {err.error_type || "RUNTIME_ERR"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs font-bold text-slate-600 truncate max-w-[200px]">{err.message}</TableCell>
                    <TableCell className="text-[10px] text-slate-400 font-bold text-right tabular-nums">
                      {new Date(err.created_at).toLocaleTimeString()}
                    </TableCell>
                  </TableRow>
                ))}
                {errors.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-12 text-slate-300 text-[10px] font-black uppercase tracking-widest italic">No System Errors Recorded</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </section>

        {/* 3. Recent Activity */}
        <section className="space-y-6">
          <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
            <Activity className="h-4 w-4 text-indigo-500" /> Recent Activity
          </h2>
          <Card className="shadow-none border-slate-200 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent bg-slate-50">
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Action</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Status</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-right">Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {serverLogs.map((log) => (
                  <TableRow key={log.id} className="hover:bg-slate-50 border-slate-100">
                    <TableCell className="space-y-0.5">
                      <p className="text-xs font-black text-slate-900">{log.action}</p>
                      <p className="text-[9px] font-mono text-slate-400 truncate max-w-[150px]">{log.route}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn(
                        "uppercase text-[9px] font-black tracking-widest",
                        log.status === 'success' ? "border-green-100 bg-green-50 text-green-700" : "border-amber-100 bg-amber-50 text-amber-700"
                      )}>
                        {log.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-[10px] text-slate-400 font-bold text-right tabular-nums">
                      {new Date(log.created_at).toLocaleTimeString()}
                    </TableCell>
                  </TableRow>
                ))}
                {serverLogs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-12 text-slate-300 text-[10px] font-black uppercase tracking-widest italic">No Activity Recorded</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </section>
      </div>
    </div>
  )
}
