import { motion } from 'framer-motion'
import Navbar from '../components/Navbar'

const sections = [
  {
    emoji: '👤',
    title: 'Citizen Guide',
    color: 'from-brown-600 to-brown-700',
    steps: [
      { icon: '📝', title: 'Create Account', desc: 'Sign up as a Citizen with your name, email, city and state.' },
      { icon: '📸', title: 'Upload Photo', desc: 'Take a clear photo of the civic issue (pothole, garbage, flooding, etc.).' },
      { icon: '🤖', title: 'AI Detection', desc: 'Our YOLOv8 AI automatically identifies the issue type and assigns priority.' },
      { icon: '📍', title: 'Add Location', desc: 'Use GPS auto-detect or manually enter street, area, city and state.' },
      { icon: '🚀', title: 'Submit Report', desc: 'Submit and earn +10 points. Track your report status in real-time.' },
      { icon: '🏆', title: 'Earn Points', desc: 'Climb the leaderboard and earn badges as you report more issues.' },
    ]
  },
  {
    emoji: '🏢',
    title: 'Worker (Admin) Guide',
    color: 'from-brown-700 to-brown-800',
    steps: [
      { icon: '🔐', title: 'Login as Worker', desc: 'Sign up with role "Worker" and your Worker ID provided by your officer.' },
      { icon: '📋', title: 'View Reports', desc: 'Access the Admin Panel to see all submitted reports with full details.' },
      { icon: '🔄', title: 'Update Status', desc: 'Change status to "In Progress" when you start working, then "Resolved" when done.' },
      { icon: '⭐', title: 'Earn Points', desc: 'High priority: +10pts, Medium: +5pts, Low: +2pts. Fast resolution earns +5 bonus.' },
      { icon: '🗺️', title: 'Use the Map', desc: 'View all issues on the map to plan your work route efficiently.' },
    ]
  },
  {
    emoji: '👑',
    title: 'Officer (Super Admin) Guide',
    color: 'from-brown-800 to-brown-900',
    steps: [
      { icon: '📊', title: 'Global Dashboard', desc: 'Monitor all reports city-wide with real-time stats and breakdowns.' },
      { icon: '👷', title: 'Worker Performance', desc: 'Track each worker\'s resolved count, score, and average resolution time.' },
      { icon: '🗺️', title: 'Area Analysis', desc: 'See which areas have the most issues and track resolution rates by zone.' },
      { icon: '📜', title: 'Activity Logs', desc: 'Full audit trail of all admin actions — who updated what and when.' },
      { icon: '🔥', title: 'Heatmap', desc: 'Visual heatmap of issue density across the city for resource planning.' },
    ]
  },
]

const pointsTable = [
  { action: 'Submit a report', points: '+10', who: 'Citizen' },
  { action: 'Resolve High priority issue', points: '+10', who: 'Worker' },
  { action: 'Resolve Medium priority issue', points: '+5', who: 'Worker' },
  { action: 'Resolve Low priority issue', points: '+2', who: 'Worker' },
  { action: 'Fast resolution (< 24 hours)', points: '+5 bonus', who: 'Worker' },
]

export default function Instructions() {
  return (
    <div className="min-h-screen bg-brown-50 dark:bg-brown-900">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <div className="text-5xl mb-3">📘</div>
          <h1 className="text-3xl font-bold text-brown-800 dark:text-brown-100">How StreetSense AI Works</h1>
          <p className="text-brown-500 dark:text-brown-400 mt-2 max-w-xl mx-auto">
            A complete guide for citizens, workers, and officers to use the platform effectively.
          </p>
        </motion.div>

        {/* Role guides */}
        <div className="space-y-10">
          {sections.map((sec, si) => (
            <motion.div
              key={sec.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: si * 0.1 }}
              viewport={{ once: true }}
            >
              <div className={`inline-flex items-center gap-2 bg-gradient-to-r ${sec.color} text-white px-5 py-2 rounded-xl font-semibold mb-5`}>
                <span>{sec.emoji}</span> {sec.title}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sec.steps.map((step, i) => (
                  <motion.div
                    key={step.title}
                    initial={{ opacity: 0, scale: 0.97 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.07 }}
                    viewport={{ once: true }}
                    className="card p-5"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">{step.icon}</span>
                      <div className="w-6 h-6 rounded-full bg-brown-600 text-white text-xs flex items-center justify-center font-bold flex-shrink-0">
                        {i + 1}
                      </div>
                      <h3 className="font-semibold text-brown-800 dark:text-brown-100 text-sm">{step.title}</h3>
                    </div>
                    <p className="text-sm text-brown-500 dark:text-brown-400 leading-relaxed">{step.desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Points table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12"
        >
          <h2 className="text-xl font-bold text-brown-800 dark:text-brown-100 mb-5 flex items-center gap-2">
            ⭐ Points System
          </h2>
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-brown-100 dark:bg-brown-700">
                  <th className="text-left px-5 py-3 text-brown-700 dark:text-brown-200 font-semibold">Action</th>
                  <th className="text-left px-5 py-3 text-brown-700 dark:text-brown-200 font-semibold">Points</th>
                  <th className="text-left px-5 py-3 text-brown-700 dark:text-brown-200 font-semibold">Who</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brown-100 dark:divide-brown-700">
                {pointsTable.map((row, i) => (
                  <tr key={i} className="hover:bg-brown-50 dark:hover:bg-brown-700/30 transition-colors">
                    <td className="px-5 py-3 text-brown-700 dark:text-brown-300">{row.action}</td>
                    <td className="px-5 py-3 font-bold text-gold">{row.points}</td>
                    <td className="px-5 py-3 text-brown-500 dark:text-brown-400">{row.who}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-10"
        >
          <h2 className="text-xl font-bold text-brown-800 dark:text-brown-100 mb-5">🏅 Badges</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { badge: '⭐ Starter', range: '0–19 pts', color: 'bg-gray-100 dark:bg-gray-800' },
              { badge: '🥉 Bronze', range: '20–49 pts', color: 'bg-amber-50 dark:bg-amber-900/20' },
              { badge: '🥈 Silver', range: '50–99 pts', color: 'bg-gray-50 dark:bg-gray-700/30' },
              { badge: '🥇 Gold', range: '100–199 pts', color: 'bg-yellow-50 dark:bg-yellow-900/20' },
              { badge: '🏆 Champion', range: '200+ pts', color: 'bg-orange-50 dark:bg-orange-900/20' },
            ].map(b => (
              <div key={b.badge} className={`card p-4 text-center ${b.color}`}>
                <div className="text-2xl mb-1">{b.badge.split(' ')[0]}</div>
                <div className="text-xs font-semibold text-brown-700 dark:text-brown-200">{b.badge.split(' ').slice(1).join(' ')}</div>
                <div className="text-xs text-brown-400 dark:text-brown-500 mt-0.5">{b.range}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
