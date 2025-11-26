import React, { useEffect, useState } from 'react'
import { listPaginated, getSupabase, logAdminAction, hasSupabaseEnv } from '../../lib/supabase'
import { CheckCircle, XCircle, Search } from 'lucide-react'
import { useStore } from '../../store/useStore'

interface SubmissionRow {
  id: string
  user_id: string
  type: string
  status: 'pending' | 'approved' | 'rejected'
  payload: any
  created_at: string
}

const Moderation: React.FC = () => {
  const { user } = useStore()
  const [items, setItems] = useState<SubmissionRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('pending')

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        setLoading(true)
        if (!hasSupabaseEnv()) {
          setError('Supabase is not configured')
          return
        }
        const { items } = await listPaginated<any>({
          table: 'content_submissions',
          page: 1,
          pageSize: 100,
          select: 'id,user_id,type,status,payload,created_at',
          orderBy: 'created_at',
          ascending: false,
        })
        if (!active) return
        setItems((items || []) as SubmissionRow[])
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Failed to load submissions'
        setError(msg)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [])

  const filtered = items.filter(it => {
    const matchesStatus = filterStatus === 'all' || it.status === filterStatus
    const matchesSearch = !searchTerm || JSON.stringify(it.payload || {}).toLowerCase().includes(searchTerm.toLowerCase())
    return matchesStatus && matchesSearch
  })

  const updateStatus = async (id: string, next: 'approved' | 'rejected') => {
    try {
      const supabase = getSupabase()
      const before = items.find(i => i.id === id)
      const { error } = await supabase
        .from('content_submissions')
        .update({ status: next, updated_at: new Date().toISOString(), reviewed_by: user?.id || null })
        .eq('id', id)
      if (error) throw error
      setItems(prev => prev.map(i => i.id === id ? { ...i, status: next } : i))
      if (user?.id) {
        await logAdminAction({
          admin_id: user.id,
          action: next === 'approved' ? 'content_approve' : 'content_reject',
          resource_type: 'content_submission',
          resource_id: id,
          before,
          after: { ...before, status: next },
          success: true,
        })
      }
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to update status')
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Moderation</h1>
        <div className="rounded-lg border border-gray-200 bg-white p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            <span className="ml-2 text-gray-700">Loading submissions…</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Moderation</h1>
      {error && (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
          <div className="text-yellow-800 font-medium">{error}</div>
          <div className="text-sm text-yellow-700 mt-1">Create table content_submissions and policies for admin read/write.</div>
        </div>
      )}

      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search payload…"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
            />
          </div>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="all">All</option>
          </select>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filtered.map(row => (
                <tr key={row.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 text-sm text-gray-900">{row.id}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{row.type}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{row.status}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{new Date(row.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateStatus(row.id, 'approved')} className="text-green-600 hover:text-green-800" title="Approve">
                        <CheckCircle className="h-4 w-4" />
                      </button>
                      <button onClick={() => updateStatus(row.id, 'rejected')} className="text-red-600 hover:text-red-800" title="Reject">
                        <XCircle className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td className="px-4 py-8 text-center text-gray-500" colSpan={5}>No submissions</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Moderation