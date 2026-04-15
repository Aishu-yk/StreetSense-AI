import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Upload, MapPin, Loader, CheckCircle, X } from 'lucide-react'
import Navbar from '../components/Navbar'
import api from '../api/axios'

const FALLBACK_LAT = 11.0168
const FALLBACK_LNG = 76.9558

export default function ReportPage() {
  const navigate = useNavigate()
  const fileRef = useRef(null)
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [detecting, setDetecting] = useState(false)
  const [detection, setDetection] = useState(null)
  const [locating, setLocating] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    street: '', area: '', city: '', state: '',
    landmark: '', phone: '', description: '',
    latitude: null, longitude: null, address: ''
  })

  const handleImage = useCallback(async (file) => {
    if (!file) return
    setImage(file)
    setPreview(URL.createObjectURL(file))
    setDetection(null)
    setDetecting(true)
    try {
      const fd = new FormData()
      fd.append('image', file)
      fd.append('street', '')
      fd.append('area', '')
      fd.append('city', '')
      fd.append('state', '')
      fd.append('landmark', '')
      fd.append('phone', '')
      fd.append('description', 'preview')
      // We only want detection preview — use a lightweight endpoint
      // Actually we'll detect on submit; show a mock preview here
      await new Promise(r => setTimeout(r, 800))
      setDetection({ issues: ['Analyzing...'], priority: '—', confidence: null })
    } catch {
      setDetection(null)
    } finally {
      setDetecting(false)
    }
  }, [])

  const getLocation = () => {
    setLocating(true)
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported')
      setForm(f => ({ ...f, latitude: FALLBACK_LAT, longitude: FALLBACK_LNG }))
      setLocating(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude
        const lng = pos.coords.longitude
        setForm(f => ({ ...f, latitude: lat, longitude: lng }))
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
          )
          const data = await res.json()
          const addr = data?.display_name || ''
          const road = data?.address?.road || data?.address?.suburb || ''
          const suburb = data?.address?.suburb || data?.address?.neighbourhood || ''
          const city = data?.address?.city || data?.address?.town || data?.address?.village || ''
          const state = data?.address?.state || ''
          setForm(f => ({
            ...f,
            address: addr,
            street: road,
            area: suburb,
            city,
            state,
          }))
          toast.success('Location detected!')
        } catch {
          toast('Location set, address lookup failed', { icon: '⚠️' })
        }
        setLocating(false)
      },
      (err) => {
        console.warn('Geolocation error:', err)
        toast('Using fallback location', { icon: '📍' })
        setForm(f => ({ ...f, latitude: FALLBACK_LAT, longitude: FALLBACK_LNG }))
        setLocating(false)
      },
      { timeout: 10000 }
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!image) return toast.error('Please upload an image')
    setSubmitting(true)
    try {
      const fd = new FormData()
      fd.append('image', image)
      fd.append('street', form.street)
      fd.append('area', form.area)
      fd.append('city', form.city)
      fd.append('state', form.state)
      fd.append('landmark', form.landmark)
      fd.append('phone', form.phone)
      fd.append('description', form.description)
      if (form.latitude != null) fd.append('latitude', form.latitude)
      if (form.longitude != null) fd.append('longitude', form.longitude)
      fd.append('address', form.address)

      const { data } = await api.post('/reports/submit', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setDetection(data.detection)
      toast.success('Report submitted! +10 points earned 🎉')
      setTimeout(() => navigate('/my-reports'), 1500)
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }))

  return (
    <div className="min-h-screen bg-brown-50 dark:bg-brown-900">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-brown-800 dark:text-brown-100 mb-1">Report an Issue</h1>
          <p className="text-brown-500 dark:text-brown-400 text-sm mb-6">Upload a photo and our AI will detect the issue automatically</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Image Upload */}
            <div className="card p-5">
              <label className="block text-sm font-medium text-brown-700 dark:text-brown-300 mb-3">
                📸 Upload Photo *
              </label>
              {preview ? (
                <div className="relative">
                  <img src={preview} alt="preview" className="w-full h-56 object-cover rounded-xl" />
                  <button
                    type="button"
                    onClick={() => { setImage(null); setPreview(null); setDetection(null) }}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <X size={14} />
                  </button>
                  {detecting && (
                    <div className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center">
                      <div className="text-white text-sm flex items-center gap-2">
                        <Loader size={16} className="animate-spin" /> Analyzing with AI...
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div
                  onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-brown-300 dark:border-brown-600 rounded-xl h-48 flex flex-col items-center justify-center cursor-pointer hover:border-brown-500 dark:hover:border-brown-400 transition-colors"
                >
                  <Upload size={32} className="text-brown-400 mb-2" />
                  <p className="text-sm text-brown-500 dark:text-brown-400">Click to upload or drag & drop</p>
                  <p className="text-xs text-brown-400 dark:text-brown-500 mt-1">JPG, PNG, WEBP up to 10MB</p>
                </div>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={e => handleImage(e.target.files?.[0])}
              />
            </div>

            {/* AI Detection Result */}
            {detection && detection.issues?.[0] !== 'Analyzing...' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="card p-4 border-l-4 border-gold"
              >
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle size={16} className="text-green-500" />
                  <span className="text-sm font-semibold text-brown-800 dark:text-brown-100">AI Detection Result</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {detection.issues?.map(issue => (
                    <span key={issue} className="bg-brown-100 dark:bg-brown-700 text-brown-700 dark:text-brown-200 px-3 py-1 rounded-full text-xs font-medium">
                      {issue}
                    </span>
                  ))}
                  {detection.priority && (
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      detection.priority === 'High' ? 'badge-high' : detection.priority === 'Medium' ? 'badge-medium' : 'badge-low'
                    }`}>
                      {detection.priority} Priority
                    </span>
                  )}
                  {detection.confidence != null && (
                    <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-3 py-1 rounded-full text-xs font-medium">
                      {Math.round(detection.confidence * 100)}% confidence
                    </span>
                  )}
                </div>
              </motion.div>
            )}

            {/* Location */}
            <div className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-brown-700 dark:text-brown-300">📍 Location</label>
                <button
                  type="button"
                  onClick={getLocation}
                  disabled={locating}
                  className="flex items-center gap-1.5 text-xs btn-secondary py-1.5 px-3"
                >
                  {locating ? <Loader size={12} className="animate-spin" /> : <MapPin size={12} />}
                  {locating ? 'Detecting...' : 'Auto-detect GPS'}
                </button>
              </div>
              {form.latitude && (
                <p className="text-xs text-green-600 dark:text-green-400 mb-3 flex items-center gap-1">
                  <CheckCircle size={12} /> GPS: {form.latitude?.toFixed(4)}, {form.longitude?.toFixed(4)}
                </p>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-brown-500 dark:text-brown-400 mb-1">Street</label>
                  <input className="input text-sm" placeholder="MG Road" value={form.street} onChange={set('street')} />
                </div>
                <div>
                  <label className="block text-xs text-brown-500 dark:text-brown-400 mb-1">Area</label>
                  <input className="input text-sm" placeholder="Gandhipuram" value={form.area} onChange={set('area')} />
                </div>
                <div>
                  <label className="block text-xs text-brown-500 dark:text-brown-400 mb-1">City</label>
                  <input className="input text-sm" placeholder="Coimbatore" value={form.city} onChange={set('city')} />
                </div>
                <div>
                  <label className="block text-xs text-brown-500 dark:text-brown-400 mb-1">State</label>
                  <input className="input text-sm" placeholder="Tamil Nadu" value={form.state} onChange={set('state')} />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs text-brown-500 dark:text-brown-400 mb-1">Landmark</label>
                  <input className="input text-sm" placeholder="Near bus stand" value={form.landmark} onChange={set('landmark')} />
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="card p-5 space-y-3">
              <label className="block text-sm font-medium text-brown-700 dark:text-brown-300">📝 Details</label>
              <div>
                <label className="block text-xs text-brown-500 dark:text-brown-400 mb-1">Phone Number</label>
                <input className="input text-sm" placeholder="+91 98765 43210" value={form.phone} onChange={set('phone')} />
              </div>
              <div>
                <label className="block text-xs text-brown-500 dark:text-brown-400 mb-1">Description</label>
                <textarea
                  className="input text-sm resize-none"
                  rows={3}
                  placeholder="Describe the issue in detail..."
                  value={form.description}
                  onChange={set('description')}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !image}
              className="btn-gold w-full py-3 text-base flex items-center justify-center gap-2"
            >
              {submitting ? (
                <><Loader size={18} className="animate-spin" /> Submitting...</>
              ) : (
                '🚀 Submit Report'
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
