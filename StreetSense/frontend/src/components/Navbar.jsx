import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sun, Moon, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
    setMenuOpen(false)
  }

  const userLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/report', label: 'Report Issue' },
    { to: '/my-reports', label: 'My Reports' },
    { to: '/map', label: 'Map' },
    { to: '/leaderboard', label: 'Leaderboard' },
  ]

  const adminLinks = [
    { to: '/admin', label: 'Admin Panel' },
    { to: '/map', label: 'Map' },
  ]

  const superLinks = [
    { to: '/super-admin', label: 'Officer Panel' },
    { to: '/map', label: 'Map' },
  ]

  const links = user?.role === 'super_admin' ? superLinks : user?.role === 'admin' ? adminLinks : userLinks

  return (
    <nav className="sticky top-0 z-50 glass border-b border-brown-200/50 dark:border-brown-700/50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-brown-800 dark:text-brown-100">
          <span className="text-2xl">🏙️</span>
          <span>StreetSense <span className="text-gold">AI</span></span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1">
          {user && links.map(l => (
            <Link
              key={l.to}
              to={l.to}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === l.to
                  ? 'bg-brown-600 text-white'
                  : 'text-brown-600 dark:text-brown-300 hover:bg-brown-100 dark:hover:bg-brown-700'
              }`}
            >
              {l.label}
            </Link>
          ))}
          {!user && (
            <>
              <Link to="/instructions" className="px-3 py-1.5 rounded-lg text-sm font-medium text-brown-600 dark:text-brown-300 hover:bg-brown-100 dark:hover:bg-brown-700">Guide</Link>
              <Link to="/login" className="btn-secondary text-sm py-1.5 px-4">Login</Link>
              <Link to="/signup" className="btn-primary text-sm py-1.5 px-4">Sign Up</Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button onClick={toggle} className="p-2 rounded-lg hover:bg-brown-100 dark:hover:bg-brown-700 transition-colors">
            {dark ? <Sun size={18} className="text-gold" /> : <Moon size={18} className="text-brown-600" />}
          </button>
          {user && (
            <div className="hidden md:flex items-center gap-2">
              <span className="text-sm text-brown-500 dark:text-brown-400">{user.name}</span>
              <button onClick={handleLogout} className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500 transition-colors">
                <LogOut size={16} />
              </button>
            </div>
          )}
          <button className="md:hidden p-2 rounded-lg hover:bg-brown-100 dark:hover:bg-brown-700" onClick={() => setMenuOpen(o => !o)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden px-4 pb-4 flex flex-col gap-1"
        >
          {user && links.map(l => (
            <Link key={l.to} to={l.to} onClick={() => setMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-brown-700 dark:text-brown-200 hover:bg-brown-100 dark:hover:bg-brown-700">
              {l.label}
            </Link>
          ))}
          {!user && (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="px-3 py-2 rounded-lg text-sm font-medium text-brown-700 dark:text-brown-200 hover:bg-brown-100 dark:hover:bg-brown-700">Login</Link>
              <Link to="/signup" onClick={() => setMenuOpen(false)} className="px-3 py-2 rounded-lg text-sm font-medium text-brown-700 dark:text-brown-200 hover:bg-brown-100 dark:hover:bg-brown-700">Sign Up</Link>
            </>
          )}
          {user && (
            <button onClick={handleLogout} className="px-3 py-2 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 text-left">
              Logout ({user.name})
            </button>
          )}
        </motion.div>
      )}
    </nav>
  )
}
