import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import Navbar from '../components/Navbar'

const ROLES = [
  { value: 'user', label: '👤 Citizen', desc: 'Report civic issues' },
  { value: 'admin', label: '🏢 Worker', desc: 'Resolve issues' },
  { value: 'super_admin', label: '👑 Officer', desc: 'Monitor & analyze' },
]

export default function Signup() {
  const [params] = useSearchParams()
  const [form, setForm] = useState({
    name: '', email: '', password: '', city: '', state: '',
    role: params.get('role') || 'user', worker_id: ''
  })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) return toast.error('Please fill required fields')
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters')
    setLoading(true)
    try {
      const payload = { ...form }
      if (form.role !== 'admin') delete payload.worker_id
      const { data } = await api.post('/auth/signup', payload)
      login(data.token, data.user)
      toast.success(`Welcome, ${data.user.name}!`)
      const role = data.user.role
      navigate(role === 'super_admin' ? '/super-admin' : role === 'admin' ? '/admin' : '/dashboard')
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-brown-50 dark:bg-brown-900">
      <Navbar />
      <div className="flex items-center justify-center min-h-[calc(100vh-64px)] px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-8 w-full max-w-lg"
        >
          <div className="text-center mb-8">
            <div className="text-4xl mb-3">🏙️</div>
            <h1 className="text-2xl font-bold text-brown-800 dark:text-brown-100">Create Account</h1>
            <p className="text-brown-500 dark:text-brown-400 text-sm mt-1">Join StreetSense AI</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role selection */}
            <div>
              <label className="block text-sm font-medium text-brown-700 dark:text-brown-300 mb-2">Select Role</label>
              <div className="grid grid-cols-3 gap-2">
                {ROLES.map(r => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, role: r.value }))}
                    className={`p-3 rounded-xl border-2 text-center transition-all ${
                      form.role === r.value
                        ? 'border-brown-600 bg-brown-50 dark:bg-brown-700'
                        : 'border-brown-200 dark:border-brown-600 hover:border-brown-400'
                    }`}
                  >
                    <div className="text-lg">{r.label.split(' ')[0]}</div>
                    <div className="text-xs font-medium text-brown-700 dark:text-brown-200 mt-1">{r.label.split(' ').slice(1).join(' ')}</div>
                    <div className="text-xs text-brown-400 dark:text-brown-500">{r.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-brown-700 dark:text-brown-300 mb-1">Full Name *</label>
                <input className="input" placeholder="John Doe" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-brown-700 dark:text-brown-300 mb-1">Email *</label>
                <input type="email" className="input" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-brown-700 dark:text-brown-300 mb-1">Password *</label>
                <input type="password" className="input" placeholder="Min 6 characters" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-brown-700 dark:text-brown-300 mb-1">City</label>
                <input className="input" placeholder="Mumbai" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-brown-700 dark:text-brown-300 mb-1">State</label>
                <input className="input" placeholder="Maharashtra" value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} />
              </div>
              {form.role === 'admin' && (
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-brown-700 dark:text-brown-300 mb-1">Worker ID</label>
                  <input className="input" placeholder="WRK-001" value={form.worker_id} onChange={e => setForm(f => ({ ...f, worker_id: e.target.value }))} />
                </div>
              )}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-brown-500 dark:text-brown-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-brown-700 dark:text-gold font-medium hover:underline">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
