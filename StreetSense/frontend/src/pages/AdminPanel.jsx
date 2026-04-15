import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { LayoutDashboard, FileText, Users, Map, ChevronDown, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import Navbar from '../components/Navbar'
import StatusBadge, { PriorityBadge } from '../components/StatusBadge'
import { SkeletonList } from '../components/Skeleton'
import api from '../api/axios'
import MapPage from './MapPage'

const SIDEBAR = [
  { id: 'dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  { id: 'reports', icon: <FileText size={18} />, label: 'Reports' },
  { id: 'users', icon: <Users size={18} />, label: 'Users' },
  { id: 'map', icon: <Map size={18} />, label: 'Map' },
]

function StatCard({ icon, label, value, color }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>{icon}</div>
      <div>
        <p className="text-xl font-bold text-brown-800 dark:text-brown-100">{value}</p>
        <p className="text-xs text-brown-500 dark:text-brown-400">{label}</p>
      </div>
    </div>
  )
}

function ReportRow({ report, onStatusChange }) {
  const [open, setOpen] = useState(false)
  const [updating, setUpdating] = useState(false)

  const update = async (status) => {
    setUpdating(true)
    try {
      const fd = new FormData()
      fd.append('status', status)
      fd.append('note', `Updated by worker`)
      await api.put(`/reports/${report.id}/status`, fd)
      toast.success(`Status → ${status}`)
      onStatusChange(report.id, status)
    } catch (e) {
      toast.error(e?.response?.data?.detail || 'Update failed')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="border-b border-brown-100 dark:border-brown-700 last:border-0">
      <div
        className="flex items-start gap-4 p-4 hover:bg-brown-50 dark:hover:bg-brown-700/30 cursor-pointer transition-colors"
        onClick={() => setOpen(o => !o)}
      >
        <div className="w-14 h-14 rounded-xl overflow-hidden bg-brown-100 dark:bg-brown-700 flex-shrink-0">
          {report.image_url ? (
            <img src={report.image_url} alt="" className="w-full h-full object-cover" onError={e => { e.target.style.display = 'none' }} />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xl">📸</div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <p className="font-semibold text-brown-800 dark:text-brown-100 text-sm">
              {report.issues?.join(', ') || 'Civic Issue'}
            </p>
            <div className="flex gap-1.5 flex-shrink-0">
              <PriorityBadge priority={report.priority} />
              <StatusBadge status={report.status} />
            </div>
          </div>
          <p className="text-xs text-brown-500 dark:text-brown-400 mt-1 truncate">
            📍 {report.address || [report.street, report.area, report.city].filter(Boolean).join(', ') || 'No address'}
          </p>
          <p className="text-xs text-brown-400 dark:text-brown-500 mt-0.5">
            By {report.username || 'Unknown'} · {report.timestamp ? new Date(report.timestamp).toLocaleDateString('en-IN') : ''}
          </p>
        </div>
        <ChevronDown size={16} className={`text-brown-400 flex-shrink-0 mt-1 transition-transform ${open ? 'rotate-180' : ''}`} />
      </div>

      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="px-4 pb-4 space-y-3"
        >
          <div className="grid grid-cols-2 gap-3 text-sm">
            {report.phone && (
              <div className="bg-brown-50 dark:bg-brown-700/50 rounded-lg p-3">
                <p className="text-xs text-brown-400 dark:text-brown-500 mb-0.5">Phone</p>
                <p className="font-medium text-brown-700 dark:text-brown-200">{report.phone}</p>
              </div>
            )}
            {report.landmark && (
              <div className="bg-brown-50 dark:bg-brown-700/50 rounded-lg p-3">
                <p className="text-xs text-brown-400 dark:text-brown-500 mb-0.5">Landmark</p>
                <p className="font-medium text-brown-700 dark:text-brown-200">{report.landmark}</p>
              </div>
            )}
            {report.city && (
              <div className="bg-brown-50 dark:bg-brown-700/50 rounded-lg p-3">
                <p className="text-xs text-brown-400 dark:text-brown-500 mb-0.5">City / State</p>
                <p className="font-medium text-brown-700 dark:text-brown-200">{[report.city, report.state].filter(Boolean).join(', ')}</p>
              </div>
            )}
            {report.confidence != null && (
              <div className="bg-brown-50 dark:bg-brown-700/50 rounded-lg p-3">
                <p className="text-xs text-brown-400 dark:text-brown-500 mb-0.5">AI Confidence</p>
                <p className="font-medium text-brown-700 dark:text-brown-200">{Math.round(report.confidence * 100)}%</p>
              </div>
            )}
          </div>
          {report.description && (
            <div className="bg-brown-50 dark:bg-brown-700/50 rounded-lg p-3 text-sm">
              <p className="text-xs text-brown-400 dark:text-brown-500 mb-0.5">Description</p>
              <p className="text-brown-700 dark:text-brown-200">{report.description}</p>
            </div>
          )}
          {/* Status actions */}
          <div className="flex gap-2 flex-wrap">
            {['Pending', 'In Progress', 'Resolved'].map(s => (
              <button
                key={s}
                disabled={updating || report.status === s}
                onClick={() => update(s)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                  report.status === s
                    ? 'bg-brown-200 dark:bg-brown-600 text-brown-500 dark:text-brown-400 cursor-default'
                    : 'bg-brown-600 hover:bg-brown-700 text-white'
                }`}
              >
                {updating ? '...' : `→ ${s}`}
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default function AdminPanel() {
  const [tab, setTab] = useState('dashboard')
  const [reports, setReports] = useState([])
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('All')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [rRes, sRes] = await Promise.all([
          api.get('/reports/all'),
          api.get('/reports/stats/admin'),
        ])
        setReports(rRes.data || [])
        setStats(sRes.data)
      } catch (e) {
        console.error(e)
        setReports([])
        setStats({ total: 0, resolved: 0, pending: 0, in_progress: 0 })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  useEffect(() => {
    if (tab === 'users') {
      api.get('/users/all').then(r => setUsers(r.data || [])).catch(() => setUsers([]))
    }
  }, [tab])

  const handleStatusChange = (id, newStatus) => {
    setReports(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r))
  }

  const filteredReports = filterStatus === 'All' ? reports : reports.filter(r => r.status === filterStatus)

  return (
    <div className="min-h-screen bg-brown-50 dark:bg-brown-900 flex flex-col">
      <Navbar />
      <div className="flex flex-1 max-w-7xl mx-auto w-full px-4 py-6 gap-6">
        {/* Sidebar */}
        <aside className="w-52 flex-shrink-0 hidden md:block">
          <div className="card p-3 sticky top-24">
            <p className="text-xs font-semibold text-brown-400 dark:text-brown-500 uppercase tracking-wider px-2 mb-2">Admin Panel</p>
            {SIDEBAR.map(s => (
              <button
                key={s.id}
                onClick={() => setTab(s.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all mb-1 ${
                  tab === s.id
                    ? 'bg-brown-600 text-white shadow-sm'
                    : 'text-brown-600 dark:text-brown-300 hover:bg-brown-100 dark:hover:bg-brown-700'
                }`}
              >
                {s.icon} {s.label}
              </button>
            ))}
          </div>
        </aside>

        {/* Mobile tabs */}
        <div className="md:hidden flex gap-2 overflow-x-auto pb-2 w-full">
          {SIDEBAR.map(s => (
            <button key={s.id} onClick={() => setTab(s.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex-shrink-0 ${
                tab === s.id ? 'bg-brown-600 text-white' : 'bg-white dark:bg-brown-800 text-brown-600 dark:text-brown-300 border border-brown-200 dark:border-brown-600'
              }`}>
              {s.icon} {s.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <main className="flex-1 min-w-0">
          {tab === 'dashboard' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2 className="text-xl font-bold text-brown-800 dark:text-brown-100 mb-5">Dashboard Overview</h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard icon={<FileText size={20} className="text-brown-600" />} label="Total Reports" value={stats?.total ?? '—'} color="bg-brown-100 dark:bg-brown-700" />
                <StatCard icon={<CheckCircle size={20} className="text-green-600" />} label="Resolved" value={stats?.resolved ?? '—'} color="bg-green-100 dark:bg-green-900/30" />
                <StatCard icon={<Clock size={20} className="text-blue-600" />} label="In Progress" value={stats?.in_progress ?? '—'} color="bg-blue-100 dark:bg-blue-900/30" />
                <StatCard icon={<AlertCircle size={20} className="text-yellow-600" />} label="Pending" value={stats?.pending ?? '—'} color="bg-yellow-100 dark:bg-yellow-900/30" />
              </div>
              <div className="card p-5">
                <h3 className="font-semibold text-brown-800 dark:text-brown-100 mb-4">Recent Reports</h3>
                {loading ? <SkeletonList count={3} /> : (
                  <div>
                    {reports.slice(0, 5).map(r => (
                      <ReportRow key={r.id} report={r} onStatusChange={handleStatusChange} />
                    ))}
                    {reports.length === 0 && (
                      <p className="text-center text-brown-400 dark:text-brown-500 py-8">No reports yet</p>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {tab === 'reports' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
                <h2 className="text-xl font-bold text-brown-800 dark:text-brown-100">All Reports ({filteredReports.length})</h2>
                <div className="flex gap-2 flex-wrap">
                  {['All', 'Pending', 'In Progress', 'Resolved'].map(s => (
                    <button key={s} onClick={() => setFilterStatus(s)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                        filterStatus === s ? 'bg-brown-600 text-white' : 'bg-white dark:bg-brown-800 text-brown-600 dark:text-brown-300 border border-brown-200 dark:border-brown-600'
                      }`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div className="card overflow-hidden">
                {loading ? <div className="p-4"><SkeletonList count={5} /></div> : (
                  filteredReports.length === 0 ? (
                    <p className="text-center text-brown-400 dark:text-brown-500 py-12">No reports found</p>
                  ) : (
                    filteredReports.map(r => (
                      <ReportRow key={r.id} report={r} onStatusChange={handleStatusChange} />
                    ))
                  )
                )}
              </div>
            </motion.div>
          )}

          {tab === 'users' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2 className="text-xl font-bold text-brown-800 dark:text-brown-100 mb-5">Users ({users.length})</h2>
              <div className="card overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-brown-100 dark:bg-brown-700">
                      <th className="text-left px-4 py-3 text-brown-700 dark:text-brown-200 font-semibold">Name</th>
                      <th className="text-left px-4 py-3 text-brown-700 dark:text-brown-200 font-semibold">Email</th>
                      <th className="text-left px-4 py-3 text-brown-700 dark:text-brown-200 font-semibold">Role</th>
                      <th className="text-left px-4 py-3 text-brown-700 dark:text-brown-200 font-semibold">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brown-100 dark:divide-brown-700">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-brown-50 dark:hover:bg-brown-700/30 transition-colors">
                        <td className="px-4 py-3 font-medium text-brown-800 dark:text-brown-100">{u.name}</td>
                        <td className="px-4 py-3 text-brown-500 dark:text-brown-400">{u.email}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            u.role === 'super_admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' :
                            u.role === 'admin' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' :
                            'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                          }`}>
                            {u.role === 'super_admin' ? '👑 Officer' : u.role === 'admin' ? '🏢 Worker' : '👤 Citizen'}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold text-gold">{u.points ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {users.length === 0 && <p className="text-center text-brown-400 dark:text-brown-500 py-8">No users found</p>}
              </div>
            </motion.div>
          )}

          {tab === 'map' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2 className="text-xl font-bold text-brown-800 dark:text-brown-100 mb-5">Issue Map</h2>
              <MapPage embedded />
            </motion.div>
          )}
        </main>
      </div>
    </div>
  )
}
