import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../components/Navbar'
import { MapPin, Brain, BarChart3, Shield, Users, Zap } from 'lucide-react'

const features = [
  { icon: <Brain size={24} />, title: 'AI Detection', desc: 'YOLOv8 automatically identifies civic issues from photos' },
  { icon: <MapPin size={24} />, title: 'GPS Tracking', desc: 'Auto-detect location and map every reported issue' },
  { icon: <BarChart3 size={24} />, title: 'Analytics', desc: 'Real-time dashboards for officers and workers' },
  { icon: <Shield size={24} />, title: 'Priority System', desc: 'AI assigns High/Medium/Low priority automatically' },
  { icon: <Users size={24} />, title: 'Leaderboard', desc: 'Earn points for reporting and resolving issues' },
  { icon: <Zap size={24} />, title: 'Fast Resolution', desc: 'Track status from Pending to Resolved in real-time' },
]

const roles = [
  { emoji: '👤', title: 'Citizen', role: 'user', desc: 'Report civic issues with AI-powered photo analysis', color: 'from-brown-600 to-brown-700' },
  { emoji: '🏢', title: 'Worker', role: 'admin', desc: 'Manage and resolve reported issues in your area', color: 'from-brown-700 to-brown-800' },
  { emoji: '👑', title: 'Officer', role: 'super_admin', desc: 'Monitor performance, analytics and city-wide data', color: 'from-brown-800 to-brown-900' },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-brown-50 dark:bg-brown-900">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden py-20 px-4">
        <div className="absolute inset-0 bg-gradient-to-br from-brown-800/10 to-gold/5 dark:from-brown-900 dark:to-brown-800" />
        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-block bg-gold/20 text-brown-700 dark:text-gold px-4 py-1.5 rounded-full text-sm font-medium mb-6">
              🚀 AI-Powered Civic Issue Management
            </span>
            <h1 className="text-5xl md:text-6xl font-extrabold text-brown-900 dark:text-brown-50 mb-6 leading-tight">
              Make Your City<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brown-600 to-gold">Smarter & Safer</span>
            </h1>
            <p className="text-lg text-brown-600 dark:text-brown-300 max-w-2xl mx-auto mb-10">
              StreetSense AI uses computer vision to detect potholes, garbage, flooding and more — connecting citizens, workers, and officers for faster resolution.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/signup" className="btn-gold text-base px-8 py-3">Get Started Free</Link>
              <Link to="/instructions" className="btn-secondary text-base px-8 py-3">Learn More</Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-16 grid grid-cols-3 gap-6 max-w-lg mx-auto"
          >
            {[['10K+', 'Issues Reported'], ['95%', 'AI Accuracy'], ['3x', 'Faster Resolution']].map(([val, label]) => (
              <div key={label} className="card p-4 text-center">
                <div className="text-2xl font-bold text-brown-700 dark:text-gold">{val}</div>
                <div className="text-xs text-brown-500 dark:text-brown-400 mt-1">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-white dark:bg-brown-800/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-brown-800 dark:text-brown-100 mb-12">
            Everything you need to fix your city
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="card p-6 hover:shadow-lg transition-shadow"
              >
                <div className="w-12 h-12 rounded-xl bg-brown-100 dark:bg-brown-700 flex items-center justify-center text-brown-600 dark:text-gold mb-4">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-brown-800 dark:text-brown-100 mb-2">{f.title}</h3>
                <p className="text-sm text-brown-500 dark:text-brown-400">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-brown-800 dark:text-brown-100 mb-4">Choose Your Role</h2>
          <p className="text-center text-brown-500 dark:text-brown-400 mb-12">Join as a citizen, worker, or officer</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {roles.map((r, i) => (
              <motion.div
                key={r.role}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.15 }}
                viewport={{ once: true }}
                className="card p-6 text-center hover:shadow-xl transition-all hover:-translate-y-1"
              >
                <div className="text-5xl mb-4">{r.emoji}</div>
                <h3 className="text-xl font-bold text-brown-800 dark:text-brown-100 mb-2">{r.title}</h3>
                <p className="text-sm text-brown-500 dark:text-brown-400 mb-6">{r.desc}</p>
                <Link
                  to={`/signup?role=${r.role}`}
                  className="btn-primary w-full block text-center text-sm"
                >
                  Join as {r.title}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-gradient-to-r from-brown-700 to-brown-800">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to improve your city?</h2>
          <p className="text-brown-200 mb-8">Join thousands of citizens making a difference with AI-powered reporting.</p>
          <div className="flex gap-4 justify-center">
            <Link to="/signup" className="btn-gold px-8 py-3 text-base">Start Reporting</Link>
            <Link to="/login" className="bg-white/20 hover:bg-white/30 text-white font-semibold px-8 py-3 rounded-xl transition-all">Login</Link>
          </div>
        </div>
      </section>

      <footer className="py-8 text-center text-brown-400 dark:text-brown-600 text-sm">
        © 2024 StreetSense AI — Making cities smarter, one report at a time.
      </footer>
    </div>
  )
}
