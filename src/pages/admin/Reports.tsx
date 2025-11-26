import React, { useEffect, useState } from 'react'
import { listAuditLogs } from '../../lib/supabase'
import { Download, Calendar } from 'lucide-react'

interface LogRow {
  timestamp: string
  admin_id: string
  action: string
  resource_type: string
  resource_id?: string
  success: boolean
}

const Reports: React.FC = () => {
  const [logs, setLogs] = useState<LogRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        setLoading(true)
        const data = await listAuditLogs(100)
        if (!active) return
        setLogs(data as LogRow[])
      } catch (e) {
        setError('Failed to load logs')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [])

  const exportCSV = () => {
    const header = ['timestamp','admin_id','action','resource_type','resource_id','success'].join(',')
    const rows = logs.map(l => [l.timestamp, l.admin_id, l.action, l.resource_type, l.resource_id || '', String(l.success)].join(','))
    const csv = [header, ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'audit_logs.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Reports</h1>
        <div className="rounded-lg border border-gray-200 bg-white p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            <span className="ml-2 text-gray-700">Loading logs…</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Reports</h1>
        <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800">
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">{error}</div>
      )}

      <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Admin</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Resource</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Success</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {logs.map(l => (
                <tr key={`${l.timestamp}-${l.admin_id}-${l.action}`} className="hover:bg-gray-50">
                  <td className="px-4 py-4 text-sm text-gray-900 flex items-center gap-2"><Calendar className="h-4 w-4" />{new Date(l.timestamp).toLocaleString()}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{l.admin_id}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{l.action}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{l.resource_type}{l.resource_id ? `:${l.resource_id}` : ''}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{l.success ? 'Yes' : 'No'}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td className="px-4 py-8 text-center text-gray-500" colSpan={5}>No logs</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Reports