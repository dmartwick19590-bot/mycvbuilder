"use client"

import { useState, useEffect } from "react"
import { getAiErrors } from "@/lib/observability"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Loader2, ShieldAlert } from "lucide-react"

export default function ErrorsPage() {
  const [errors, setErrors] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchErrors = async () => {
      const data = await getAiErrors()
      setErrors(data || [])
      setLoading(false)
    }
    fetchErrors()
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
          <ShieldAlert className="h-5 w-5 text-red-500" />
          System Error Logs
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/50 hover:bg-transparent">
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Fault Type</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Message</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Timestamp</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {errors.map((err) => (
              <TableRow key={err.id} className="hover:bg-red-50/30 transition-colors group border-slate-100">
                <TableCell>
                  <Badge variant="outline" className="uppercase text-[9px] font-black tracking-widest border-red-100 bg-red-50 text-red-700">
                    {err.error_type || "RUNTIME_ERR"}
                  </Badge>
                </TableCell>
                <TableCell className="max-w-[400px]">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-slate-700">{err.message}</span>
                    {err.stack && (
                      <span className="text-[9px] font-mono text-slate-400 line-clamp-1 group-hover:line-clamp-none transition-all">
                        {err.stack}
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right text-[10px] font-bold text-slate-400 tabular-nums">
                  {new Date(err.created_at).toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
            {errors.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-20 text-slate-400 italic font-medium">No system errors recorded.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
