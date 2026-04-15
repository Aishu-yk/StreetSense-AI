import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Filter, Plus } from 'lucide-react'
import Navbar from '../components/Navbar'
import StatusBadge, { PriorityBadge } from '../components/StatusBadge'
import { SkeletonList } from '../components/Skeleton'
import api from '../api/axios'

const STATUSES = ['All', 'Pending', 'In Progress', 'Resolved']

export default function MyReports() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/reports/my')
        setReports(data || [])
      } catch (e) {
        console.error(e)
        setReports([])
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  const filtered = filter === 'All' ? reports : reports.filter(r => r.status === filter)

  return (
    <div className="min-h-screen bg-brown-50 dark:bg-brown-900">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-brown-800 dark:text-brown-100">My Reports</h1>
            <p className="text-sm text-brown-500 dark:text-brown-400">{reports.length} total reports</p>
          </div>
          <Link to="/report" className="btn-gold flex items-center gap-2 text-sm">
            <Plus size={16} /> New Report
          </Link>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-5 flex-wrap">
          {STATUSES.map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                filter === s
                  ? 'bg-brown-600 text-white shadow-sm'
                  : 'bg-white dark:bg-brown-800 text-brown-600 dark:text-brown-300 border border-brown-200 dark:border-brown-600 hover:border-brown-400'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="card p-4"><SkeletonList count={4} /></div>
        ) : filtered.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="text-5xl mb-3">📋</div>
            <p className="text-brown-500 dark:text-brown-400 mb-4">
              {filter === 'All' ? 'No reports yet' : `No ${filter} reports`}
            </p>
            {filter === 'All' && (
              <Link to="/report" className="btn-primary text-sm">Submit your first report</Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {filtered.map((r, i) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: i * 0.04 }}
                  className="card p-4 cursor-pointer hover:shadow-md transition-all"
                  onClick={() => setSelected(selected?.id === r.id ? null : r)}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-brown-100 dark:bg-brown-700 flex-shrink-0">
                      {r.image_url ? (
                        <img src={r.image_url} alt="report" className="w-full h-full object-cover" onError={e => { e.target.style.display = 'none' }} />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">📸</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <p className="font-semibold text-brown-800 dark:text-brown-100 text-sm">
                          {r.issues?.join(', ') || 'Civic Issue'}
                        </p>
                        <div className="flex gap-1.5 flex-shrink-0">
                          <PriorityBadge priority={r.priority} />
                          <StatusBadge status={r.status} />
                        </div>
                      </div>
                      <p className="text-xs text-brown-500 dark:text-brown-400 mt-1 truncate">
                        📍 {r.address || [r.area, r.city].filter(Boolean).join(', ') || 'Location not specified'}
                      </p>
                      <p className="text-xs text-brown-400 dark:text-brown-500 mt-0.5">
                        {r.timestamp ? new Date(r.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                      </p>
                    </div>
                  </div>

                  {/* Expanded details */}
                  <AnimatePresence>
                    {selected?.id === r.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-4 border-t border-brown-100 dark:border-brown-700 space-y-2"
                      >
                        {r.description && (
                          <p className="text-sm text-brown-600 dark:text-brown-300">
                            <span className="font-medium">Description:</span> {r.description}
                          </p>
                        )}
                        {r.phone && (
                          <p className="text-sm text-brown-600 dark:text-brown-300">
                            <span className="font-medium">Phone:</span> {r.phone}
                          </p>
                        )}
                        {r.confidence != null && (
                          <p className="text-sm text-brown-600 dark:text-brown-300">
                            <span className="font-medium">AI Confidence:</span> {Math.round(r.confidence * 100)}%
                          </p>
                        )}
                        {/* Status history */}
                        {r.status_history?.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-semibold text-brown-700 dark:text-brown-300 mb-2">Status History</p>
                            <div className="space-y-1.5">
                              {r.status_history.map((h, idx) => (
                                <div key={idx} className="flex items-center gap-2 text-xs text-brown-500 dark:text-brown-400">
                                  <div className="w-1.5 h-1.5 rounded-full bg-brown-400 flex-shrink-0" />
                                  <span className="font-medium">{h.status}</span>
                                  {h.note && <span>— {h.note}</span>}
                                  <span className="ml-auto">
                                    {h.timestamp ? new Date(h.timestamp).toLocaleDateString() : ''}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}
