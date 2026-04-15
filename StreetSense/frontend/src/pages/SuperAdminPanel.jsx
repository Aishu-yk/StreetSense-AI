import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, Users, BarChart3, ScrollText, Map,
  TrendingUp, CheckCircle, Clock, AlertCircle, FileText
} from 'lucide-react'
import Navbar from '../components/Navbar'
import { SkeletonList, SkeletonCard } from '../components/Skeleton'
import api from '../api/axios'

const SIDEBAR = [
  { id: 'global', icon: <LayoutDashboard size={18} />, label: 'Global Dashboard' },
  { id: 'workers', icon: <Users size={18} />, label: 'Worker Performance' },
  { id: 'area', icon: <BarChart3 size={18} />, label: 'Area Analysis' },
  { id: 'logs', icon: <ScrollText size={18} />, label: 'Activity Logs' },
]

function StatCard({ icon, label, value, color, sub }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>{icon}</div>
      <div>
        <p className="text-xl font-bold text-brown-800 dark:text-brown-100">{value}</p>
        <p className="text-xs text-brown-500 dark:text-brown-400">{label}</p>
        {sub && <p className="text-xs text-green-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

function ProgressBar({ value, max, color = 'bg-brown-500' }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-brown-100 dark:bg-brown-700 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-brown-500 dark:text-brown-400 w-8 text-right">{pct}%</span>
    </div>
  )
}

export default function SuperAdminPanel() {
  const [tab, setTab] = useState('global')
  const [globalStats, setGlobalStats] = useState(null)
  const [workers, setWorkers] = useState([])
  const [areas, setAreas] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(false)

  const load = async (section) => {
    setLoading(true)
    try {
      if (section === 'global') {
        const { data } = await api.get('/analytics/global-stats')
        setGlobalStats(data)
      } else if (section === 'workers') {
        const { data } = await api.get('/users/workers/performance')
        setWorkers(data || [])
      } else if (section === 'area') {
        const { data } = await api.get('/analytics/area')
        setAreas(data || [])
      } else if (section === 'logs') {
        const { data } = await api.get('/analytics/logs')
        setLogs(data || [])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(tab) }, [tab])

  const maxAreaCount = areas.reduce((m, a) => Math.max(m, a.count), 0)

  return (
    <div className="min-h-screen bg-brown-50 dark:bg-brown-900 flex flex-col">
      <Navbar />
      <div className="flex flex-1 max-w-7xl mx-auto w-full px-4 py-6 gap-6">
        {/* Sidebar */}
        <aside className="w-56 flex-shrink-0 hidden md:block">
          <div className="card p-3 sticky top-24">
            <p className="text-xs font-semibold text-brown-400 dark:text-brown-500 uppercase tracking-wider px-2 mb-2">Officer Panel</p>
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

          {/* Global Dashboard */}
          {tab === 'global' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2 className="text-xl font-bold text-brown-800 dark:text-brown-100 mb-5">Global Dashboard</h2>
              {loading ? (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <StatCard icon={<FileText size={20} className="text-brown-600" />} label="Total Reports" value={globalStats?.total ?? 0} color="bg-brown-100 dark:bg-brown-700" />
                    <StatCard icon={<CheckCircle size={20} className="text-green-600" />} label="Resolved" value={globalStats?.resolved ?? 0} color="bg-green-100 dark:bg-green-900/30"
                      sub={globalStats?.total ? `${Math.round((globalStats.resolved / globalStats.total) * 100)}% rate` : ''} />
                    <StatCard icon={<Clock size={20} className="text-blue-600" />} label="In Progress" value={globalStats?.in_progress ?? 0} color="bg-blue-100 dark:bg-blue-900/30" />
                    <StatCard icon={<AlertCircle size={20} className="text-yellow-600" />} label="Pending" value={globalStats?.pending ?? 0} color="bg-yellow-100 dark:bg-yellow-900/30" />
                  </div>

                  {/* Issue type breakdown */}
                  {globalStats?.issue_types?.length > 0 && (
                    <div className="card p-5">
                      <h3 className="font-semibold text-brown-800 dark:text-brown-100 mb-4 flex items-center gap-2">
                        <TrendingUp size={18} /> Top Issue Types
                      </h3>
                      <div className="space-y-3">
                        {globalStats.issue_types.map(it => (
                          <div key={it.issue}>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-brown-700 dark:text-brown-200">{it.issue}</span>
                              <span className="font-semibold text-brown-600 dark:text-gold">{it.count}</span>
                            </div>
                            <ProgressBar value={it.count} max={globalStats.issue_types[0]?.count || 1} color="bg-brown-500" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {(!globalStats?.issue_types?.length) && (
                    <div className="card p-10 text-center">
                      <div className="text-4xl mb-3">📊</div>
                      <p className="text-brown-400 dark:text-brown-500">No data yet. Reports will appear here once submitted.</p>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}

          {/* Worker Performance */}
          {tab === 'workers' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2 className="text-xl font-bold text-brown-800 dark:text-brown-100 mb-5">Worker Performance</h2>
              {loading ? (
                <div className="card p-4"><SkeletonList count={4} /></div>
              ) : workers.length === 0 ? (
                <div className="card p-12 text-center">
                  <div className="text-4xl mb-3">👷</div>
                  <p className="text-brown-400 dark:text-brown-500">No workers registered yet.</p>
                </div>
              ) : (
                <div className="card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-brown-100 dark:bg-brown-700">
                          <th className="text-left px-4 py-3 text-brown-700 dark:text-brown-200 font-semibold">Worker</th>
                          <th className="text-left px-4 py-3 text-brown-700 dark:text-brown-200 font-semibold">Worker ID</th>
                          <th className="text-left px-4 py-3 text-brown-700 dark:text-brown-200 font-semibold">Issues Solved</th>
                          <th className="text-left px-4 py-3 text-brown-700 dark:text-brown-200 font-semibold">Score</th>
                          <th className="text-left px-4 py-3 text-brown-700 dark:text-brown-200 font-semibold">Avg Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brown-100 dark:divide-brown-700">
                        {workers.map((w, i) => (
                          <motion.tr
                            key={w.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="hover:bg-brown-50 dark:hover:bg-brown-700/30 transition-colors"
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brown-400 to-brown-600 flex items-center justify-center text-white text-xs font-bold">
                                  {w.name?.[0]?.toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-medium text-brown-800 dark:text-brown-100">{w.name}</p>
                                  <p className="text-xs text-brown-400 dark:text-brown-500">{w.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-brown-500 dark:text-brown-400 font-mono text-xs">{w.worker_id || '—'}</td>
                            <td className="px-4 py-3">
                              <span className="font-bold text-brown-700 dark:text-brown-200">{w.issues_solved}</span>
                            </td>
                            <td className="px-4 py-3 font-bold text-gold">{w.points}</td>
                            <td className="px-4 py-3 text-brown-500 dark:text-brown-400">
                              {w.avg_resolution_hours > 0 ? `${w.avg_resolution_hours}h` : '—'}
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Area Analysis */}
          {tab === 'area' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2 className="text-xl font-bold text-brown-800 dark:text-brown-100 mb-5">Area Analysis</h2>
              {loading ? (
                <div className="card p-4"><SkeletonList count={5} /></div>
              ) : areas.length === 0 ? (
                <div className="card p-12 text-center">
                  <div className="text-4xl mb-3">🗺️</div>
                  <p className="text-brown-400 dark:text-brown-500">No area data yet. Reports with location will appear here.</p>
                </div>
              ) : (
                <div className="card p-5">
                  <div className="space-y-4">
                    {areas.map((a, i) => (
                      <motion.div
                        key={a.area}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-brown-800 dark:text-brown-100">{a.area}</span>
                            <span className="text-xs text-brown-400 dark:text-brown-500">
                              {a.resolved}/{a.count} resolved
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-brown-700 dark:text-gold">{a.count} issues</span>
                          </div>
                        </div>
                        <div className="flex gap-1 h-3">
                          {/* Resolved portion */}
                          <div
                            className="bg-green-500 rounded-l-full transition-all"
                            style={{ width: `${maxAreaCount > 0 ? (a.resolved / maxAreaCount) * 100 : 0}%` }}
                          />
                          {/* Unresolved portion */}
                          <div
                            className="bg-brown-300 dark:bg-brown-600 rounded-r-full transition-all"
                            style={{ width: `${maxAreaCount > 0 ? ((a.count - a.resolved) / maxAreaCount) * 100 : 0}%` }}
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  <div className="flex gap-4 mt-5 text-xs text-brown-500 dark:text-brown-400">
                    <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-green-500" /> Resolved</div>
                    <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-brown-300 dark:bg-brown-600" /> Pending/In Progress</div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Activity Logs */}
          {tab === 'logs' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2 className="text-xl font-bold text-brown-800 dark:text-brown-100 mb-5">Activity Logs</h2>
              {loading ? (
                <div className="card p-4"><SkeletonList count={6} /></div>
              ) : logs.length === 0 ? (
                <div className="card p-12 text-center">
                  <div className="text-4xl mb-3">📜</div>
                  <p className="text-brown-400 dark:text-brown-500">No activity logged yet. Worker actions will appear here.</p>
                </div>
              ) : (
                <div className="card overflow-hidden">
                  <div className="divide-y divide-brown-100 dark:divide-brown-700">
                    {logs.map((log, i) => (
                      <motion.div
                        key={log.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.03 }}
                        className="flex items-start gap-4 px-5 py-3.5 hover:bg-brown-50 dark:hover:bg-brown-700/30 transition-colors"
                      >
                        <div className="w-8 h-8 rounded-full bg-brown-100 dark:bg-brown-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <ScrollText size={14} className="text-brown-500 dark:text-brown-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-brown-800 dark:text-brown-100">{log.action}</p>
                          <p className="text-xs text-brown-400 dark:text-brown-500 mt-0.5">
                            Worker: <span className="font-mono">{log.worker_id?.slice(-8) || '—'}</span>
                            {log.report_id && <> · Report: <span className="font-mono">{log.report_id?.slice(-8)}</span></>}
                          </p>
                        </div>
                        <p className="text-xs text-brown-400 dark:text-brown-500 flex-shrink-0">
                          {log.timestamp ? new Date(log.timestamp).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

        </main>
      </div>
    </div>
  )
}
