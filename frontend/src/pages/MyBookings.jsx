import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { apiMyBookings } from '../services/api'
import {
  Ticket, Calendar, Bus, AlertCircle, ChevronRight,
  Hash, MapPin, Clock, CheckCircle, AlertTriangle, Search
} from 'lucide-react'

const TABS = ['All', 'Upcoming', 'Completed', 'Waitlist']

export default function MyBookings() {
  const { session } = useAuth()
  const [list, setList] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('All')

  useEffect(() => {
    if (!session?.username) return
    let cancelled = false
    async function load() {
      setLoading(true); setError('')
      try {
        const rows = await apiMyBookings()
        if (!cancelled) setList(Array.isArray(rows) ? rows : [])
      } catch (e) {
        if (!cancelled) { setError(e.message || 'Could not load bookings.'); setList([]) }
      } finally {
        if (!cancelled) setLoading(false) }
    }
    load()
    return () => { cancelled = true }
  }, [session?.username])

  const today = new Date().toISOString().split('T')[0]

  const filtered = list.filter(b => {
    if (activeTab === 'All') return true
    if (activeTab === 'Upcoming') return b.date >= today && b.status !== 'Waiting'
    if (activeTab === 'Completed') return b.date < today
    if (activeTab === 'Waitlist') return b.status === 'Waiting'
    return true
  })

  const counts = {
    All: list.length,
    Upcoming: list.filter(b => b.date >= today && b.status !== 'Waiting').length,
    Completed: list.filter(b => b.date < today).length,
    Waitlist: list.filter(b => b.status === 'Waiting').length,
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#4f46e5,#059669)' }}>
              <Ticket className="h-5 w-5 text-white" />
            </div>
            My Trips
          </h1>
          <p className="mt-1 text-slate-500 text-sm">All your upcoming and past bus bookings in one place.</p>
        </div>
        <Link to="/search" className="btn-primary rounded-xl px-5 py-2.5 text-sm whitespace-nowrap">
          <Search className="h-4 w-4" /> Find New Bus
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-2xl p-1">
        {TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold transition-all ${activeTab === tab ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            {tab}
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${activeTab === tab ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-500'}`}>
              {counts[tab]}
            </span>
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="rounded-2xl bg-white border border-slate-100 shadow-sm p-6 animate-pulse">
              <div className="flex gap-4">
                <div className="w-16 h-16 bg-slate-100 rounded-2xl shimmer shrink-0" />
                <div className="flex-1 space-y-3">
                  <div className="h-5 shimmer rounded w-1/2" />
                  <div className="h-4 shimmer rounded w-3/4" />
                  <div className="h-3 shimmer rounded w-1/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-100 p-6 flex items-start gap-4">
          <AlertCircle className="h-6 w-6 text-red-500 shrink-0" />
          <div>
            <h3 className="font-bold text-red-800">Could not load trips</h3>
            <p className="text-sm text-red-600 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && filtered.length === 0 && (
        <div className="rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center py-20 text-center px-6">
          <div className="h-20 w-20 rounded-3xl flex items-center justify-center mx-auto mb-5"
            style={{ background: 'linear-gradient(135deg,#eef2ff,#d1fae5)' }}>
            <Ticket className="h-10 w-10 text-indigo-300" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">No {activeTab !== 'All' ? activeTab.toLowerCase() : ''} trips</h3>
          <p className="text-slate-500 max-w-sm mb-8">
            {activeTab === 'All' ? "You haven't booked any trips yet. Ready to explore?" : `No ${activeTab.toLowerCase()} bookings found.`}
          </p>
          <Link to="/search" className="btn-primary px-8 py-3 rounded-xl">Search Buses</Link>
        </div>
      )}

      {/* Booking Cards */}
      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map(b => (
            <BookingCard key={b.id} booking={b} />
          ))}
        </div>
      )}
    </div>
  )
}

function BookingCard({ booking: b }) {
  const isWaiting = b.status === 'Waiting'
  const isPast = b.date < new Date().toISOString().split('T')[0]

  return (
    <div className={`bg-white rounded-2xl border shadow-sm hover:shadow-md transition-all overflow-hidden ${isWaiting ? 'border-amber-200' : isPast ? 'border-slate-100' : 'border-indigo-100'}`}>
      {/* Status bar */}
      <div className={`h-1 w-full ${isWaiting ? 'bg-amber-400' : isPast ? 'bg-slate-200' : 'bg-gradient-to-r from-indigo-500 to-emerald-500'}`} />

      <div className="p-5 sm:p-6">
        {/* Top row */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-4">
            {/* Date block */}
            <div className={`flex flex-col items-center justify-center w-14 h-14 rounded-2xl shrink-0 ${isWaiting ? 'bg-amber-50' : isPast ? 'bg-slate-50' : 'bg-indigo-50'}`}>
              <p className={`text-xs font-bold uppercase ${isWaiting ? 'text-amber-500' : isPast ? 'text-slate-400' : 'text-indigo-500'}`}>
                {new Date(b.date).toLocaleDateString('en-GB', { month: 'short' })}
              </p>
              <p className={`text-2xl font-black leading-tight ${isWaiting ? 'text-amber-700' : isPast ? 'text-slate-600' : 'text-indigo-800'}`}>
                {new Date(b.date).toLocaleDateString('en-GB', { day: '2-digit' })}
              </p>
            </div>

            {/* Route */}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl font-black text-slate-900">{b.source}</span>
                <ChevronRight className="h-5 w-5 text-slate-300" />
                <span className="text-xl font-black text-slate-900">{b.destination}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                <span className="flex items-center gap-1"><Bus className="h-3.5 w-3.5" /> {b.busNumber}</span>
                <span className="text-slate-300">·</span>
                <span className="flex items-center gap-1"><Hash className="h-3.5 w-3.5" /> {b.id}</span>
              </div>
            </div>
          </div>

          {/* Status badge */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold self-start shrink-0 ${isWaiting ? 'bg-amber-50 text-amber-700 border border-amber-200' : isPast ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
            {isWaiting ? <AlertTriangle className="h-3.5 w-3.5" /> : <CheckCircle className="h-3.5 w-3.5" />}
            {isWaiting ? `Waitlist #${b.position}` : isPast ? 'Completed' : 'Confirmed'}
          </div>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          {[
            { label: 'Seat', value: b.seatNumber, highlight: !isWaiting },
            { label: 'PIN', value: b.passengerPin, mono: true },
            { label: 'Amount', value: `₹${b.amount}` },
            { label: 'Bus', value: b.busNumber },
          ].map(({ label, value, highlight, mono }) => (
            <div key={label} className="bg-slate-50 rounded-xl p-3">
              <p className="text-xs text-slate-400 font-medium mb-1">{label}</p>
              <p className={`text-sm font-bold ${highlight ? 'text-indigo-600' : 'text-slate-900'} ${mono ? 'font-mono' : ''}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 justify-end">
          <Link to={`/ticket/${encodeURIComponent(b.id)}`}
            className="btn-primary px-5 py-2.5 rounded-xl text-sm">
            <Ticket className="h-4 w-4" /> View Ticket
          </Link>
        </div>
      </div>
    </div>
  )
}
