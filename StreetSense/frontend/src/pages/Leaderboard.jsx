import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Medal, Star } from 'lucide-react'
import Navbar from '../components/Navbar'
import { SkeletonList } from '../components/Skeleton'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

function getBadge(points) {
  if (points >= 200) return { label: '🏆 Champion', color: 'text-yellow-500' }
  if (points >= 100) return { label: '🥇 Gold', color: 'text-yellow-400' }
  if (points >= 50)  return { label: '🥈 Silver', color: 'text-gray-400' }
  if (points >= 20)  return { label: '🥉 Bronze', color: 'text-amber-600' }
  return { label: '⭐ Starter', color: 'text-brown-400' }
}

function RankIcon({ rank }) {
  if (rank === 1) return <Trophy size={20} className="text-yellow-500" />
  if (rank === 2) return <Medal size={20} className="text-gray-400" />
  if (rank === 3) return <Medal size={20} className="text-amber-600" />
  return <span className="text-sm font-bold text-brown-400 w-5 text-center">{rank}</span>
}

export default function Leaderboard() {
  const { user } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/users/leaderboard')
        setUsers(data || [])
      } catch (e) {
        console.error(e)
        setUsers([])
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  const myRank = users.findIndex(u => u.id === user?.id) + 1

  return (
    <div className="min-h-screen bg-brown-50 dark:bg-brown-900">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center mb-8">
            <div className="text-5xl mb-3">🏆</div>
            <h1 className="text-2xl font-bold text-brown-800 dark:text-brown-100">Leaderboard</h1>
            <p className="text-brown-500 dark:text-brown-400 text-sm mt-1">Top civic contributors ranked by points</p>
            {myRank > 0 && (
              <div className="inline-block mt-3 bg-gold/20 text-brown-700 dark:text-gold px-4 py-1.5 rounded-full text-sm font-medium">
                Your rank: #{myRank}
              </div>
            )}
          </div>

          {/* Top 3 podium */}
          {!loading && users.length >= 3 && (
            <div className="flex items-end justify-center gap-3 mb-8">
              {[users[1], users[0], users[2]].map((u, i) => {
                const actualRank = i === 0 ? 2 : i === 1 ? 1 : 3
                const heights = ['h-20', 'h-28', 'h-16']
                const badge = getBadge(u?.points || 0)
                return (
                  <motion.div
                    key={u?.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex flex-col items-center gap-2 flex-1"
                  >
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brown-400 to-brown-600 flex items-center justify-center text-white font-bold text-lg shadow-md">
                      {u?.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <p className="text-xs font-semibold text-brown-700 dark:text-brown-200 text-center truncate w-full px-1">{u?.name}</p>
                    <p className="text-xs text-brown-500 dark:text-brown-400">{u?.points} pts</p>
                    <div className={`w-full ${heights[i]} rounded-t-xl flex items-center justify-center ${
                      actualRank === 1 ? 'bg-yellow-400' : actualRank === 2 ? 'bg-gray-300 dark:bg-gray-600' : 'bg-amber-600'
                    }`}>
                      <span className="text-white font-bold text-lg">#{actualRank}</span>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )}

          {/* Full list */}
          <div className="card overflow-hidden">
            {loading ? (
              <div className="p-4"><SkeletonList count={6} /></div>
            ) : users.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-4xl mb-3">📊</div>
                <p className="text-brown-500 dark:text-brown-400">No data yet. Be the first to report!</p>
              </div>
            ) : (
              <div className="divide-y divide-brown-100 dark:divide-brown-700">
                {users.map((u, i) => {
                  const badge = getBadge(u.points || 0)
                  const isMe = u.id === user?.id
                  return (
                    <motion.div
                      key={u.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className={`flex items-center gap-4 px-5 py-3.5 ${isMe ? 'bg-gold/10 dark:bg-gold/5' : 'hover:bg-brown-50 dark:hover:bg-brown-700/30'} transition-colors`}
                    >
                      <div className="w-7 flex items-center justify-center flex-shrink-0">
                        <RankIcon rank={i + 1} />
                      </div>
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brown-400 to-brown-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        {u.name?.[0]?.toUpperCase() || '?'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-brown-800 dark:text-brown-100 text-sm flex items-center gap-1.5">
                          {u.name}
                          {isMe && <span className="text-xs bg-gold/30 text-brown-700 dark:text-gold px-1.5 py-0.5 rounded-full">You</span>}
                        </p>
                        <p className="text-xs text-brown-400 dark:text-brown-500">{u.city || 'Citizen'}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-bold text-brown-700 dark:text-gold text-sm">{u.points} pts</p>
                        <p className={`text-xs ${badge.color}`}>{badge.label}</p>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
