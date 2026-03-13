"use client"

import { useState, useEffect } from "react"
import { getServerLogs } from "@/lib/observability"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Loader2, Activity, Globe } from "lucide-react"
import { cn } from "@/lib/utils"

export default function ApiRequestsPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLogs = async () => {
      const data = await getServerLogs()
      setLogs(data || [])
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
      <CardHeader>
        <CardTitle className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          Live API Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/50 hover:bg-transparent">
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Route</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Action</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Status</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Timestamp</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.id} className="hover:bg-slate-50 transition-colors border-slate-100">
                <TableCell className="font-mono text-[11px] text-slate-500">
                  <div className="flex items-center gap-2">
                    <Globe className="h-3 w-3 text-slate-300" />
                    {log.route}
                  </div>
                </TableCell>
                <TableCell className="font-bold text-xs">{log.action}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={cn(
                    "uppercase text-[9px] font-black tracking-widest",
                    log.status === 'success' ? "border-green-100 bg-green-50 text-green-700" : "border-amber-100 bg-amber-50 text-amber-700"
                  )}>
                    {log.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right text-[10px] font-bold text-slate-400 tabular-nums">
                  {new Date(log.created_at).toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
            {logs.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-20 text-slate-400 italic font-medium">No API logs recorded yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
