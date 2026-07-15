import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { apiSearchTrips, apiTripCities } from '../services/api'
import { CITIES } from '../services/constants'
import {
  Search as SearchIcon, MapPin, Calendar, Bus, Clock,
  Filter, AlertCircle, ChevronRight, Check, AlertTriangle,
  Star, ArrowLeftRight, X, SlidersHorizontal, TrendingUp,
  Zap, Wifi, Coffee, Wind, Moon, Sun
} from 'lucide-react'

function todayISO() {
  const d = new Date()
  const z = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
}

// Amenity icons for bus cards
const AMENITY_ICONS = {
  AC: <Wind className="h-3.5 w-3.5" />,
  WiFi: <Wifi className="h-3.5 w-3.5" />,
  Coffee: <Coffee className="h-3.5 w-3.5" />,
  Sleeper: <Moon className="h-3.5 w-3.5" />,
  Seater: <Sun className="h-3.5 w-3.5" />,
}

export default function Search() {
  const location = useLocation()
  const navigate = useNavigate()
  const [cityOptions, setCityOptions] = useState(CITIES)
  const [showMobileFilters, setShowMobileFilters] = useState(false)

  const getParam = (name, def = '') => new URLSearchParams(location.search).get(name) || def

  const [source, setSource] = useState(() => getParam('source', 'Hyderabad'))
  const [destination, setDestination] = useState(() => getParam('destination', 'Bangalore'))
  const [date, setDate] = useState(() => getParam('date', todayISO()))
  const [busType, setBusType] = useState(() => getParam('busType', ''))
  const [smartQuery, setSmartQuery] = useState(() => getParam('q', ''))
  const [sortBy, setSortBy] = useState('price') // price | duration | departure | rating

  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const s = getParam('source', 'Hyderabad')
    const dest = getParam('destination', 'Bangalore')
    const dt = getParam('date', todayISO())
    const bt = getParam('busType', '')
    const q = getParam('q', '')
    setSource(s); setDestination(dest); setDate(dt); setBusType(bt); setSmartQuery(q)
  }, [location.search])

  useEffect(() => {
    let cancelled = false
    async function loadCities() {
      try {
        const cities = await apiTripCities()
        if (!cancelled && Array.isArray(cities) && cities.length > 0) setCityOptions(cities)
      } catch { /* keep CITIES */ }
    }
    loadCities()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function run() {
      setLoading(true); setError('')
      try {
        const trips = await apiSearchTrips({ source, destination, date, busType, q: smartQuery })
        if (!cancelled) setResults(Array.isArray(trips) ? trips : [])
      } catch (e) {
        if (!cancelled) { setError(e.message || 'Could not load trips. Is the API running?'); setResults([]) }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    run()
    return () => { cancelled = true }
  }, [source, destination, date, busType, smartQuery])

  function swap() { const tmp = source; setSource(destination); setDestination(tmp) }

  function doSearch(e) {
    e?.preventDefault()
    const q = new URLSearchParams({ source, destination, date, ...(busType && { busType }) })
    navigate(`/search?${q.toString()}`)
  }

  // Sort results
  const sorted = [...results].sort((a, b) => {
    if (sortBy === 'price') return a.fare - b.fare
    if (sortBy === 'rating') return b.bus.rating - a.bus.rating
    if (sortBy === 'departure') return a.departureTime.localeCompare(b.departureTime)
    return 0
  })

  return (
    <div className="space-y-0 -mx-4 sm:-mx-6 lg:-mx-8 -mt-8">

      {/* ── Top Search Bar ── */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-emerald-900 px-4 sm:px-6 lg:px-8 py-5">
        <form onSubmit={doSearch}
          className="mx-auto max-w-5xl flex flex-col lg:flex-row items-stretch gap-2">
          
          <div className="flex flex-1 gap-2 items-center">
            {/* Source */}
            <div className="flex-1 relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-indigo-300" />
              <select value={source} onChange={e => setSource(e.target.value)}
                className="w-full h-12 pl-9 pr-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-300 appearance-none backdrop-blur-sm">
                {cityOptions.map(c => <option key={c} value={c} className="text-slate-900 bg-white">{c}</option>)}
              </select>
            </div>

            {/* Swap */}
            <button type="button" onClick={swap}
              className="h-10 w-10 shrink-0 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all flex items-center justify-center hover:rotate-180 duration-300">
              <ArrowLeftRight className="h-4 w-4" />
            </button>

            {/* Destination */}
            <div className="flex-1 relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-300" />
              <select value={destination} onChange={e => setDestination(e.target.value)}
                className="w-full h-12 pl-9 pr-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-300 appearance-none backdrop-blur-sm">
                {cityOptions.map(c => <option key={c} value={c} className="text-slate-900 bg-white">{c}</option>)}
              </select>
            </div>
          </div>

          {/* Date */}
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-300" />
            <input type="date" value={date} min={todayISO()} onChange={e => setDate(e.target.value)}
              className="h-12 w-full lg:w-48 pl-9 pr-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-purple-300 backdrop-blur-sm" />
          </div>

          <button type="submit"
            className="btn-primary h-12 px-7 rounded-xl font-bold whitespace-nowrap">
            <SearchIcon className="h-4 w-4" /> Search
          </button>
        </form>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-6 max-w-7xl mx-auto w-full">

        {/* ── Sidebar Filters ── */}
        <aside className={`${showMobileFilters ? 'fixed inset-0 z-50 bg-black/50' : 'hidden'} lg:block lg:static lg:z-auto lg:bg-transparent`}
          onClick={() => setShowMobileFilters(false)}>
          <div onClick={e => e.stopPropagation()}
            className={`${showMobileFilters ? 'absolute right-0 top-0 bottom-0 w-72 bg-white overflow-y-auto p-6' : ''} lg:w-72 lg:p-0 lg:shrink-0`}>
            
            {showMobileFilters && (
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-slate-900">Filters</h3>
                <button onClick={() => setShowMobileFilters(false)}>
                  <X className="h-5 w-5 text-slate-500" />
                </button>
              </div>
            )}

            <div className="sticky top-24 space-y-5">
              {/* Bus Type */}
              <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Filter className="h-4 w-4 text-indigo-500" /> Bus Type
                </h3>
                <div className="space-y-2">
                  {[
                    { value: '', label: 'All Buses', count: results.length },
                    { value: 'AC', label: '❄️ AC', count: results.filter(r => r.bus.busType === 'AC').length },
                    { value: 'Normal', label: '🌬️ Non-AC', count: results.filter(r => r.bus.busType === 'Normal').length },
                  ].map(opt => (
                    <label key={opt.value} className="flex items-center justify-between cursor-pointer group py-1">
                      <div className="flex items-center gap-2.5">
                        <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all ${busType === opt.value ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300 group-hover:border-indigo-400'}`}>
                          {busType === opt.value && <div className="h-2 w-2 rounded-full bg-white" />}
                        </div>
                        <input type="radio" name="bustype" value={opt.value} checked={busType === opt.value}
                          onChange={e => setBusType(e.target.value)} className="sr-only" />
                        <span className="text-sm font-medium text-slate-700">{opt.label}</span>
                      </div>
                      <span className="text-xs text-slate-400 font-medium">{opt.count}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Seat Type */}
              <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 mb-4">Seat Type</h3>
                <div className="space-y-2">
                  {['All', 'Sleeper', 'Seater'].map(type => (
                    <label key={type} className="flex items-center gap-2.5 cursor-pointer group py-1">
                      <div className="h-5 w-5 rounded border-2 border-slate-300 group-hover:border-indigo-400 flex items-center justify-center transition-all">
                        <Check className="h-3 w-3 text-indigo-600 opacity-0 group-hover:opacity-50" />
                      </div>
                      <span className="text-sm font-medium text-slate-700">{type === 'All' ? '🪑 All Seats' : type === 'Sleeper' ? '🌙 Sleeper' : '☀️ Seater'}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Smart NLP Filter */}
              <div className="bg-gradient-to-br from-indigo-900 to-emerald-900 rounded-2xl p-5 text-white">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="h-4 w-4 text-amber-300" />
                  <h3 className="text-sm font-bold">Smart Filter</h3>
                  <span className="text-[10px] bg-amber-400 text-amber-950 font-bold px-1.5 py-0.5 rounded-full uppercase">AI</span>
                </div>
                <p className="text-xs text-indigo-200 mb-3">Describe what you want naturally</p>
                <input type="text" value={smartQuery} onChange={e => setSmartQuery(e.target.value)}
                  placeholder='e.g. "AC sleeper under ₹800"'
                  className="w-full h-10 px-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-300" />
                {smartQuery && (
                  <button onClick={() => setSmartQuery('')}
                    className="mt-2 text-xs text-indigo-300 hover:text-white flex items-center gap-1 transition-colors">
                    <X className="h-3 w-3" /> Clear filter
                  </button>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* ── Main Results ── */}
        <div className="flex-1 min-w-0 space-y-5">
          
          {/* Results header + sort */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-black text-slate-900">
                {source} → {destination}
              </h1>
              <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-0.5">
                <Calendar className="h-3.5 w-3.5" /> {formatDate(date)}
                {!loading && !error && (
                  <span className="ml-2 text-indigo-600 font-semibold">
                    · {results.length} bus{results.length !== 1 ? 'es' : ''} found
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {/* Mobile filter toggle */}
              <button onClick={() => setShowMobileFilters(true)}
                className="lg:hidden flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
                <SlidersHorizontal className="h-4 w-4" /> Filters
              </button>
              {/* Sort */}
              <div className="relative">
                <TrendingUp className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                  className="h-10 pl-9 pr-4 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 appearance-none shadow-sm">
                  <option value="price">Sort: Price ↑</option>
                  <option value="departure">Sort: Departure</option>
                  <option value="rating">Sort: Rating ↓</option>
                </select>
              </div>
            </div>
          </div>

          {/* Loading skeletons */}
          {loading && (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 animate-pulse">
                  <div className="flex gap-4">
                    <div className="w-14 h-14 bg-slate-100 rounded-2xl shimmer" />
                    <div className="flex-1 space-y-3">
                      <div className="h-4 shimmer rounded w-3/4" />
                      <div className="h-4 shimmer rounded w-1/2" />
                      <div className="h-3 shimmer rounded w-1/3" />
                    </div>
                    <div className="w-24 space-y-2">
                      <div className="h-6 shimmer rounded" />
                      <div className="h-8 shimmer rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-2xl bg-red-50 border border-red-100 p-6 flex items-start gap-4">
              <AlertCircle className="h-6 w-6 text-red-500 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-red-800">Couldn't load routes</h3>
                <p className="text-sm text-red-600 mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Empty */}
          {!loading && !error && results.length === 0 && (
            <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-white flex flex-col items-center py-20 text-center px-6">
              <div className="h-20 w-20 rounded-3xl flex items-center justify-center mb-5"
                style={{ background: 'linear-gradient(135deg,#eef2ff,#d1fae5)' }}>
                <Bus className="h-10 w-10 text-indigo-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">No buses found</h3>
              <p className="text-slate-500 max-w-sm">Try a different date, swap cities, or clear your filters to see more results.</p>
            </div>
          )}

          {/* Bus Cards */}
          {!loading && !error && sorted.length > 0 && (
            <div className="space-y-4">
              {sorted.map(trip => (
                <BusCard key={trip.tripId} trip={trip} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function BusCard({ trip }) {
  const isAvail = trip.availableCount > 0

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-300 overflow-hidden bus-stripe">
      {/* Top: Operator + Badges */}
      <div className="px-5 pt-4 pb-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-50">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl flex items-center justify-center text-white font-black text-sm"
            style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
            {trip.bus.busNumber.slice(0, 2)}
          </div>
          <div>
            <p className="font-bold text-slate-900 text-sm">{trip.bus.busNumber}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${trip.bus.busType === 'AC' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                {trip.bus.busType === 'AC' ? <Wind className="h-2.5 w-2.5" /> : null} {trip.bus.busType}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 uppercase">
                {trip.bus.seatType === 'Sleeper' ? <Moon className="h-2.5 w-2.5" /> : <Sun className="h-2.5 w-2.5" />} {trip.bus.seatType}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="star-rating">★ {trip.bus.rating.toFixed(1)}</span>
          {!isAvail && (
            <span className="flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
              <AlertTriangle className="h-3 w-3" /> Waitlist
            </span>
          )}
        </div>
      </div>

      {/* Main: Times + Price */}
      <div className="px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        {/* Times */}
        <div className="flex flex-1 items-center gap-4">
          <div className="text-center">
            <p className="text-2xl font-black text-slate-900 leading-none">{trip.departureTime}</p>
            <p className="text-xs font-semibold text-slate-400 mt-1 uppercase">{trip.source.slice(0, 3)}</p>
          </div>

          <div className="flex-1 flex flex-col items-center gap-1 px-2">
            <div className="relative w-full flex items-center">
              <div className="flex-1 border-t-2 border-dashed border-slate-200" />
              <Bus className="h-5 w-5 text-indigo-400 mx-2 shrink-0" />
              <div className="flex-1 border-t-2 border-dashed border-slate-200" />
            </div>
            <p className="text-xs text-slate-400 font-medium">Direct · Non-stop</p>
          </div>

          <div className="text-center">
            <p className="text-2xl font-black text-slate-900 leading-none">{trip.arrivalTime}</p>
            <p className="text-xs font-semibold text-slate-400 mt-1 uppercase">{trip.destination.slice(0, 3)}</p>
          </div>
        </div>

        {/* Divider */}
        <div className="hidden sm:block h-14 w-px bg-slate-100 shrink-0" />

        {/* Seats */}
        <div className="flex sm:flex-col items-center sm:items-start gap-3 sm:gap-1 sm:w-32 shrink-0">
          <p className="text-xs text-slate-400 font-medium">Available</p>
          {isAvail ? (
            <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-600">
              <Check className="h-4 w-4" /> {trip.availableCount} seat{trip.availableCount !== 1 ? 's' : ''}
            </div>
          ) : (
            <div className="text-sm font-bold text-amber-600">Waitlist only</div>
          )}
        </div>

        {/* Divider */}
        <div className="hidden sm:block h-14 w-px bg-slate-100 shrink-0" />

        {/* Price + CTA */}
        <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-2 sm:w-36 shrink-0 ml-auto sm:ml-0">
          <div className="text-right">
            {trip.surgePercent > 0 && (
              <p className="text-xs text-slate-400 line-through leading-none">₹{trip.originalFare}</p>
            )}
            <p className="text-2xl font-black text-slate-900 leading-tight">₹{trip.fare}</p>
            {trip.surgePercent > 0 && (
              <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">
                +{trip.surgePercent}% surge
              </span>
            )}
          </div>

          {isAvail ? (
            <Link to={`/book/${encodeURIComponent(trip.tripId)}`}
              className="btn-primary w-full sm:w-auto justify-center px-5 py-2.5 rounded-xl text-sm">
              Book Now <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <Link to={`/book/${encodeURIComponent(trip.tripId)}`}
              className="inline-flex items-center justify-center gap-1.5 w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
              style={{ background: 'linear-gradient(135deg,#d97706,#f59e0b)' }}>
              Join Waitlist <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
