"use client"

import { useState, useEffect } from "react"
import { getAiStats } from "@/lib/observability"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import dynamic from "next/dynamic"
import { 
  Loader2,
  TrendingUp,
  Cpu,
  Activity,
  Layers,
  Zap, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
} from "lucide-react"
import { cn } from "@/lib/utils"

// Consolidated dynamic Recharts import for stability
const Recharts = dynamic(() => import("recharts").then(mod => ({
  ResponsiveContainer: mod.ResponsiveContainer,
  BarChart: mod.BarChart,
  Bar: mod.Bar,
  XAxis: mod.XAxis,
  YAxis: mod.YAxis,
  CartesianGrid: mod.CartesianGrid,
  Tooltip: mod.Tooltip,
  Cell: mod.Cell
})), { ssr: false })

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const fetchData = async () => {
      const data = await getAiStats()
      setStats(data)
      setLoading(false)
    }
    fetchData()

    // Polling for live dashboard
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [])

  if (loading || !mounted) {
    return (
      <div className="h-96 flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  const chartData = stats?.recent?.slice(0, 15).reverse().map((r: any, i: number) => ({
    name: i + 1,
    latency: r.latency_ms,
    status: r.status
  }))

  return (
    <div className="space-y-8 pb-12">
      <div className="grid gap-6 md:grid-cols-4">
        <Card className="shadow-none border-slate-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-indigo-50 rounded-lg"><Activity className="h-4 w-4 text-indigo-600" /></div>
              <span className="text-[10px] font-black uppercase text-slate-400">Requests / Min</span>
            </div>
            <div className="text-3xl font-black">{stats?.reqsPerMin || 0}</div>
            <p className="text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-widest">Real-time throughput</p>
          </CardContent>
        </Card>

        <Card className="shadow-none border-slate-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-green-50 rounded-lg"><CheckCircle2 className="h-4 w-4 text-green-600" /></div>
              <span className="text-[10px] font-black uppercase text-slate-400">Success Rate</span>
            </div>
            <div className="flex items-end gap-2">
              <div className="text-3xl font-black">{Math.round(stats?.successRate || 0)}%</div>
            </div>
            <Progress value={stats?.successRate} className="h-1 mt-3 bg-green-100" />
          </CardContent>
        </Card>

        <Card className="shadow-none border-slate-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-amber-50 rounded-lg"><Clock className="h-4 w-4 text-amber-600" /></div>
              <span className="text-[10px] font-black uppercase text-slate-400">Avg Latency</span>
            </div>
            <div className="text-3xl font-black">{stats?.avgLatency || 0}ms</div>
            <p className="text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-widest">Server Response Time</p>
          </CardContent>
        </Card>

        <Card className="shadow-none border-slate-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-purple-50 rounded-lg"><Layers className="h-4 w-4 text-purple-600" /></div>
              <span className="text-[10px] font-black uppercase text-slate-400">Queue Length</span>
            </div>
            <div className="text-3xl font-black">{stats?.queueLength || 0}</div>
            <p className="text-[10px] text-purple-400 mt-2 font-bold uppercase tracking-widest">Pending Jobs</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="shadow-none border-slate-200 md:col-span-2 h-[400px]">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" /> Performance History
              </CardTitle>
              <CardDescription className="text-[10px] uppercase font-bold text-slate-400">Last 15 Traces</CardDescription>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                 <div className="h-2 w-2 rounded-full bg-primary" />
                 <span className="text-[10px] font-bold uppercase text-slate-400">Success</span>
              </div>
              <div className="flex items-center gap-2">
                 <div className="h-2 w-2 rounded-full bg-red-500" />
                 <span className="text-[10px] font-bold uppercase text-slate-400">Error</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="h-[300px] w-full pt-4">
            <Recharts.ResponsiveContainer width="100%" height="100%">
              <Recharts.BarChart data={chartData}>
                <Recharts.CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <Recharts.XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                <Recharts.YAxis fontSize={10} axisLine={false} tickLine={false} />
                <Recharts.Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Recharts.Bar dataKey="latency" radius={[4, 4, 0, 0]}>
                  {chartData?.map((entry: any, index: number) => (
                    <Recharts.Cell key={`cell-${index}`} fill={entry.status === 'error' ? '#ef4444' : '#6366f1'} />
                  ))}
                </Recharts.Bar>
              </Recharts.BarChart>
            </Recharts.ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-none border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
              <Cpu className="h-4 w-4 text-primary" /> Status Console
            </CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
               {stats?.recent?.slice(0, 7).map((r: any) => (
                 <div key={r.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 group transition-all hover:border-primary/20">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "h-2 w-2 rounded-full",
                        r.status === 'success' ? "bg-green-500" : "bg-red-500"
                      )} />
                      <div className="space-y-0.5">
                        <p className="text-[11px] font-bold">{r.model}</p>
                        <p className="text-[9px] text-slate-400 font-mono uppercase tracking-tighter">REQ_{r.id.slice(0, 4)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-black">{r.latency_ms}ms</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase">{mounted ? new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '...'}</p>
                    </div>
                 </div>
               ))}
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
