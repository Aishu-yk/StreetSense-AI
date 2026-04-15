import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, CheckCircle, Clock, Star, Plus, ChevronRight } from 'lucide-react'
import Navbar from '../components/Navbar'
import StatusBadge from '../components/StatusBadge'
import { SkeletonCard, SkeletonList } from '../components/Skeleton'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

function StatCard({ icon, label, value, color, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="card p-5 flex items-center gap-4"
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-brown-800 dark:text-brown-100">{value}</p>
        <p className="text-sm text-brown-500 dark:text-brown-400">{label}</p>
      </div>
    </motion.div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [reports, setReports] = useState([])
  const [loadingStats, setLoadingStats] = useState(true)
  const [loadingReports, setLoadingReports] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/reports/stats/overview')
        setStats(data)
      } catch (e) {
        console.error('Stats error:', e)
        setStats({ total: 0, resolved: 0, pending: 0, in_progress: 0, points: 0 })
      } finally {
        setLoadingStats(false)
      }
    }

    const fetchReports = async () => {
      try {
        const { data } = await api.get('/reports/my')
        setReports(data?.slice(0, 5) || [])
      } catch (e) {
        console.error('Reports error:', e)
        setReports([])
      } finally {
        setLoadingReports(false)
      }
    }

    fetchStats()
    fetchReports()
  }, [])

  const statCards = [
    { icon: <FileText size={22} className="text-brown-600" />, label: 'Total Reports', value: stats?.total ?? 0, color: 'bg-brown-100 dark:bg-brown-700', delay: 0 },
    { icon: <CheckCircle size={22} className="text-green-600" />, label: 'Resolved', value: stats?.resolved ?? 0, color: 'bg-green-100 dark:bg-green-900/30', delay: 0.1 },
    { icon: <Clock size={22} className="text-yellow-600" />, label: 'Pending', value: stats?.pending ?? 0, color: 'bg-yellow-100 dark:bg-yellow-900/30', delay: 0.2 },
    { icon: <Star size={22} className="text-gold" />, label: 'Points Earned', value: stats?.points ?? 0, color: 'bg-amber-100 dark:bg-amber-900/30', delay: 0.3 },
  ]

  return (
    <div className="min-h-screen bg-brown-50 dark:bg-brown-900">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-brown-800 dark:text-brown-100">
              Welcome back, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p className="text-brown-500 dark:text-brown-400 text-sm mt-1">Here's your civic activity overview</p>
          </div>
          <Link to="/report" className="btn-gold flex items-center gap-2">
            <Plus size={18} /> Report Issue
          </Link>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {loadingStats
            ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
            : statCards.map(s => <StatCard key={s.label} {...s} />)
          }
        </div>

        {/* Recent Reports */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-brown-800 dark:text-brown-100">Recent Reports</h2>
            <Link to="/my-reports" className="text-sm text-brown-600 dark:text-gold hover:underline flex items-center gap-1">
              View all <ChevronRight size={14} />
            </Link>
          </div>

          {loadingReports ? (
            <SkeletonList count={3} />
          ) : reports.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-3">📋</div>
              <p className="text-brown-500 dark:text-brown-400 mb-4">No reports yet</p>
              <Link to="/report" className="btn-primary text-sm">Submit your first report</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((r, i) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-brown-50 dark:hover:bg-brown-700/50 transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-brown-100 dark:bg-brown-700 flex-shrink-0">
                    {r.image_url ? (
                      <img src={r.image_url} alt="report" className="w-full h-full object-cover" onError={e => { e.target.style.display = 'none' }} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xl">📸</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-brown-800 dark:text-brown-100 text-sm truncate">
                      {r.issues?.join(', ') || 'Civic Issue'}
                    </p>
                    <p className="text-xs text-brown-400 dark:text-brown-500 truncate">{r.address || r.area || 'Location not specified'}</p>
                  </div>
                  <StatusBadge status={r.status} />
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
          {[
            { to: '/map', emoji: '🗺️', label: 'View Map' },
            { to: '/my-reports', emoji: '📋', label: 'My Reports' },
            { to: '/leaderboard', emoji: '🏆', label: 'Leaderboard' },
            { to: '/instructions', emoji: '📘', label: 'Guide' },
          ].map(l => (
            <Link key={l.to} to={l.to}
              className="card p-4 text-center hover:shadow-md transition-all hover:-translate-y-0.5">
              <div className="text-2xl mb-1">{l.emoji}</div>
              <div className="text-xs font-medium text-brown-700 dark:text-brown-300">{l.label}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
