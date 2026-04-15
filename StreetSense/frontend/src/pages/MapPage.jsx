import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Loader, RefreshCw } from 'lucide-react'
import Navbar from '../components/Navbar'
import api from '../api/axios'

// Leaflet imports — safe dynamic import to avoid SSR issues
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const FALLBACK = [11.0168, 76.9558] // Coimbatore

const priorityColor = { High: '#ef4444', Medium: '#f97316', Low: '#22c55e' }

function makeIcon(color) {
  return L.divIcon({
    className: '',
    html: `<div style="width:14px;height:14px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.4)"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  })
}

function RecenterButton({ center }) {
  const map = useMap()
  return (
    <button
      onClick={() => map.setView(center, 14)}
      className="absolute bottom-6 right-4 z-[1000] bg-white dark:bg-brown-800 shadow-lg rounded-xl p-2.5 hover:bg-brown-50 dark:hover:bg-brown-700 transition-colors border border-brown-200 dark:border-brown-600"
      title="Recenter map"
    >
      <MapPin size={18} className="text-brown-600 dark:text-gold" />
    </button>
  )
}

function MapUpdater({ center }) {
  const map = useMap()
  useEffect(() => {
    if (center) map.setView(center, 13)
  }, [center, map])
  return null
}

export default function MapPage({ embedded = false }) {
  const [reports, setReports] = useState([])
  const [userPos, setUserPos] = useState(null)
  const [center, setCenter] = useState(FALLBACK)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const c = [pos.coords.latitude, pos.coords.longitude]
          setUserPos(c)
          setCenter(c)
        },
        () => {
          setUserPos(FALLBACK)
          setCenter(FALLBACK)
        },
        { timeout: 8000 }
      )
    } else {
      setUserPos(FALLBACK)
    }

    // Fetch reports
    const fetchReports = async () => {
      try {
        const { data } = await api.get('/reports/map')
        const valid = (data || []).filter(
          r => r?.latitude != null && r?.longitude != null &&
               !isNaN(r.latitude) && !isNaN(r.longitude)
        )
        setReports(valid)
      } catch (e) {
        console.error('Map reports error:', e)
        setError('Could not load reports')
        setReports([])
      } finally {
        setLoading(false)
      }
    }
    fetchReports()
  }, [])

  const statusCounts = reports.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1
    return acc
  }, {})

  return (
    <div className={embedded ? '' : 'min-h-screen bg-brown-50 dark:bg-brown-900'}>
      {!embedded && <Navbar />}
      <div className={embedded ? '' : 'max-w-6xl mx-auto px-4 py-6'}>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-brown-800 dark:text-brown-100">Issue Map</h1>
              <p className="text-sm text-brown-500 dark:text-brown-400">
                {loading ? 'Loading...' : `${reports.length} issues plotted`}
              </p>
            </div>
            <div className="flex gap-3 flex-wrap">
              {Object.entries(statusCounts).map(([s, c]) => (
                <span key={s} className={`text-xs px-3 py-1 rounded-full font-medium ${
                  s === 'Resolved' ? 'badge-resolved' : s === 'In Progress' ? 'badge-progress' : 'badge-pending'
                }`}>
                  {s}: {c}
                </span>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="flex gap-4 mb-3 flex-wrap">
            {Object.entries(priorityColor).map(([p, c]) => (
              <div key={p} className="flex items-center gap-1.5 text-xs text-brown-600 dark:text-brown-400">
                <div className="w-3 h-3 rounded-full border border-white shadow" style={{ background: c }} />
                {p} Priority
              </div>
            ))}
            <div className="flex items-center gap-1.5 text-xs text-brown-600 dark:text-brown-400">
              <div className="w-3 h-3 rounded-full bg-blue-500 border border-white shadow" />
              Your Location
            </div>
          </div>

          {/* Map Container — always fixed height, never blank */}
          <div className="relative rounded-2xl overflow-hidden shadow-lg border border-brown-200 dark:border-brown-700" style={{ height: '520px' }}>
            {loading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-brown-100 dark:bg-brown-800">
                <div className="flex flex-col items-center gap-3">
                  <Loader size={28} className="animate-spin text-brown-600 dark:text-gold" />
                  <p className="text-sm text-brown-500 dark:text-brown-400">Loading map...</p>
                </div>
              </div>
            )}

            <MapContainer
              center={center}
              zoom={13}
              style={{ height: '100%', width: '100%' }}
              scrollWheelZoom={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapUpdater center={center} />

              {/* User location */}
              {userPos && (
                <>
                  <Circle
                    center={userPos}
                    radius={80}
                    pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.2 }}
                  />
                  <Marker position={userPos} icon={makeIcon('#3b82f6')}>
                    <Popup>
                      <div className="text-sm font-medium">📍 Your Location</div>
                    </Popup>
                  </Marker>
                </>
              )}

              {/* Issue markers */}
              {reports.map(r => {
                const lat = parseFloat(r.latitude)
                const lng = parseFloat(r.longitude)
                if (isNaN(lat) || isNaN(lng)) return null
                const color = priorityColor[r.priority] || '#6b7280'
                return (
                  <Marker key={r.id} position={[lat, lng]} icon={makeIcon(color)}>
                    <Popup maxWidth={240}>
                      <div className="text-sm space-y-1.5 p-1">
                        {r.image_url && (
                          <img
                            src={r.image_url}
                            alt="issue"
                            className="w-full h-28 object-cover rounded-lg mb-2"
                            onError={e => { e.target.style.display = 'none' }}
                          />
                        )}
                        <p className="font-semibold text-brown-800">{r.issues?.join(', ') || 'Civic Issue'}</p>
                        <p className="text-brown-500 text-xs">{r.address || 'Address not available'}</p>
                        <div className="flex gap-1.5 flex-wrap mt-1">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            r.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                            r.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>{r.status}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: color + '22', color }}>
                            {r.priority}
                          </span>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                )
              })}

              <RecenterButton center={center} />
            </MapContainer>
          </div>

          {error && (
            <p className="text-center text-sm text-red-500 mt-3">{error}</p>
          )}

          {!loading && reports.length === 0 && !error && (
            <p className="text-center text-sm text-brown-400 dark:text-brown-500 mt-3">
              No reports with location data yet. Submit a report with GPS to see it here.
            </p>
          )}
        </motion.div>
      </div>
    </div>
  )
}
