import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import {
  Search, MapPin, Calendar, ArrowRight, ArrowLeftRight,
  Shield, Clock, CreditCard, Smartphone, Star,
  TrendingUp, Users, Bus, ChevronRight, BusFront,
  Zap, ThumbsUp, Headphones
} from 'lucide-react'

const POPULAR_ROUTES = [
  { from: 'Hyderabad', to: 'Bangalore', duration: '8h 30m', price: 699, buses: 42, rating: 4.5 },
  { from: 'Mumbai', to: 'Pune', duration: '3h 15m', price: 299, buses: 68, rating: 4.7 },
  { from: 'Delhi', to: 'Jaipur', duration: '5h 20m', price: 450, buses: 35, rating: 4.4 },
  { from: 'Chennai', to: 'Coimbatore', duration: '7h 45m', price: 550, buses: 29, rating: 4.6 },
  { from: 'Bangalore', to: 'Mysore', duration: '3h 00m', price: 220, buses: 55, rating: 4.8 },
  { from: 'Hyderabad', to: 'Vijayawada', duration: '5h 10m', price: 380, buses: 47, rating: 4.3 },
]

const STATS = [
  { value: '10M+', label: 'Happy Passengers', icon: Users },
  { value: '5,000+', label: 'Active Routes', icon: TrendingUp },
  { value: '500+', label: 'Bus Operators', icon: Bus },
  { value: '99.2%', label: 'On-time Rate', icon: Clock },
]

const FEATURES = [
  { icon: Shield, title: 'Secure Booking', desc: 'Bank-grade encryption on every transaction. Your payment data is always safe.', color: 'from-indigo-500 to-indigo-600' },
  { icon: Zap, title: 'Instant Confirmation', desc: 'Ticket confirmed in under 5 seconds. No waiting, no uncertainty.', color: 'from-amber-500 to-orange-500' },
  { icon: Smartphone, title: 'Digital Tickets', desc: 'Store your ticket on your phone. Board the bus with just a tap.', color: 'from-emerald-500 to-teal-500' },
  { icon: Headphones, title: '24/7 Support', desc: 'Our team is always available to help you, any hour of the day.', color: 'from-purple-500 to-pink-500' },
  { icon: CreditCard, title: 'Easy Refunds', desc: 'Hassle-free cancellation and instant refunds to your original payment method.', color: 'from-blue-500 to-cyan-500' },
  { icon: ThumbsUp, title: 'Best Price Guarantee', desc: 'We compare fares across operators to always show you the lowest price.', color: 'from-rose-500 to-pink-500' },
]

const TESTIMONIALS = [
  { name: 'Riya Sharma', city: 'Hyderabad', rating: 5, text: 'BusGo made my Hyderabad to Bangalore trip so easy! The seat selection was smooth and the e-ticket worked perfectly at boarding.' },
  { name: 'Arjun Mehta', city: 'Mumbai', rating: 5, text: 'Best bus booking app I\'ve used. Got a great deal on my Mumbai-Pune route and the AC sleeper was super comfortable.' },
  { name: 'Priya Nair', city: 'Chennai', rating: 4, text: 'Very clean UI and fast booking process. The cancellation was also handled quickly when my plans changed.' },
]

export default function Home() {
  const navigate = useNavigate()
  const [from, setFrom] = useState('Hyderabad')
  const [to, setTo] = useState('Bangalore')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])

  function swapCities() {
    setFrom(to)
    setTo(from)
  }

  function handleSearch(e) {
    e.preventDefault()
    const q = new URLSearchParams({ source: from, destination: to, date })
    navigate(`/search?${q.toString()}`)
  }

  function pickRoute(r) {
    const q = new URLSearchParams({ source: r.from, destination: r.to, date })
    navigate(`/search?${q.toString()}`)
  }

  return (
    <div className="space-y-0 -mt-8">

      {/* ──────────────────────────────────── HERO ──────────────────────────────────── */}
      <section className="relative overflow-hidden pb-24 pt-16 lg:pt-24">
        {/* Background */}
        <div className="absolute inset-0 hero-gradient opacity-95 z-0" />
        <div className="absolute inset-0 z-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 80%, #7c3aed 0%, transparent 60%), radial-gradient(circle at 80% 20%, #059669 0%, transparent 60%)' }} />
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 z-0 opacity-10"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.1) 1px,transparent 1px)', backgroundSize: '40px 40px' }} />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 backdrop-blur-sm mb-6">
              <span className="pulse-dot" />
              <span className="text-xs font-semibold tracking-wider text-white uppercase">Live — 1,200+ buses on the move today</span>
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-none mb-5">
              Travel Smarter,<br />
              <span style={{ background: 'linear-gradient(135deg,#a5b4fc,#6ee7b7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Book Easier.
              </span>
            </h1>
            <p className="mx-auto max-w-xl text-lg text-indigo-200 leading-relaxed">
              Choose from 5,000+ routes, select your seat, and get your e-ticket instantly. No queues, no hassle.
            </p>
          </div>

          {/* Search Widget */}
          <div className="mx-auto max-w-4xl">
            <form onSubmit={handleSearch}
              className="rounded-3xl bg-white p-3 shadow-2xl shadow-black/30 flex flex-col lg:flex-row gap-2 items-stretch">
              
              {/* From */}
              <div className="flex-1 relative group">
                <label className="absolute top-2.5 left-4 text-[10px] font-bold uppercase tracking-wider text-indigo-500">From</label>
                <div className="absolute bottom-3.5 left-4">
                  <MapPin className="h-4 w-4 text-slate-400" />
                </div>
                <input type="text" value={from} onChange={e => setFrom(e.target.value)} required
                  placeholder="Leaving from..." id="home-from"
                  className="w-full h-16 pt-7 pb-2 pl-10 pr-4 rounded-2xl text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-slate-50 group-hover:bg-indigo-50/50 transition-colors" />
              </div>

              {/* Swap */}
              <div className="flex items-center justify-center shrink-0 z-10">
                <button type="button" onClick={swapCities}
                  className="h-10 w-10 rounded-xl bg-indigo-50 border-2 border-white text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700 transition-all flex items-center justify-center shadow-sm hover:rotate-180 duration-300">
                  <ArrowLeftRight className="h-4 w-4" />
                </button>
              </div>

              {/* To */}
              <div className="flex-1 relative group">
                <label className="absolute top-2.5 left-4 text-[10px] font-bold uppercase tracking-wider text-emerald-600">To</label>
                <div className="absolute bottom-3.5 left-4">
                  <MapPin className="h-4 w-4 text-slate-400" />
                </div>
                <input type="text" value={to} onChange={e => setTo(e.target.value)} required
                  placeholder="Going to..." id="home-to"
                  className="w-full h-16 pt-7 pb-2 pl-10 pr-4 rounded-2xl text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-slate-50 group-hover:bg-emerald-50/50 transition-colors" />
              </div>

              {/* Date */}
              <div className="flex-1 relative group">
                <label className="absolute top-2.5 left-4 text-[10px] font-bold uppercase tracking-wider text-purple-500">Date</label>
                <div className="absolute bottom-3.5 left-4">
                  <Calendar className="h-4 w-4 text-slate-400" />
                </div>
                <input type="date" value={date} min={new Date().toISOString().split('T')[0]}
                  onChange={e => setDate(e.target.value)} required id="home-date"
                  className="w-full h-16 pt-7 pb-2 pl-10 pr-4 rounded-2xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-400 bg-slate-50 group-hover:bg-purple-50/50 transition-colors" />
              </div>

              {/* Submit */}
              <button type="submit" id="home-search-btn"
                className="btn-primary h-16 px-8 rounded-2xl text-base font-bold whitespace-nowrap shrink-0 shadow-lg">
                <Search className="h-5 w-5" /> Search Buses
              </button>
            </form>

            {/* Quick tags */}
            <div className="flex flex-wrap items-center gap-2 mt-4 justify-center">
              <span className="text-xs text-white/60 font-medium">Popular:</span>
              {[
                { f: 'Hyderabad', t: 'Bangalore' },
                { f: 'Mumbai', t: 'Pune' },
                { f: 'Delhi', t: 'Jaipur' },
                { f: 'Chennai', t: 'Coimbatore' },
              ].map(r => (
                <button key={`${r.f}-${r.t}`} type="button" onClick={() => { setFrom(r.f); setTo(r.t) }}
                  className="rounded-full bg-white/10 border border-white/20 px-3 py-1 text-xs font-semibold text-white hover:bg-white/20 transition-colors">
                  {r.f} → {r.t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0 z-10">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" className="w-full h-16 sm:h-20">
            <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" fill="#f8fafc" />
          </svg>
        </div>
      </section>

      {/* ──────────────────────────────── STATS BAR ──────────────────────────────── */}
      <section className="bg-slate-50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {STATS.map(({ value, label, icon: Icon }) => (
              <div key={label} className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-6 rounded-2xl bg-white border border-slate-100 shadow-sm card-lift">
                <div className="h-12 w-12 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ background: 'linear-gradient(135deg,#eef2ff,#d1fae5)' }}>
                  <Icon className="h-6 w-6 text-indigo-600" />
                </div>
                <div className="text-center sm:text-left">
                  <p className="text-3xl font-black text-slate-900 leading-none">{value}</p>
                  <p className="text-sm text-slate-500 font-medium mt-1">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ──────────────────────────────── POPULAR ROUTES ──────────────────────────────── */}
      <section className="py-16 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="section-tag mb-3">🔥 Trending</span>
              <h2 className="text-3xl font-black text-slate-900 sm:text-4xl">Popular Routes</h2>
              <p className="mt-2 text-slate-500">Top searched routes by thousands of travelers this week.</p>
            </div>
            <Link to="/search" className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap transition-colors">
              See all routes <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {POPULAR_ROUTES.map((route) => (
              <button key={`${route.from}-${route.to}`} onClick={() => pickRoute(route)}
                className="text-left group rounded-2xl bg-white border border-slate-100 shadow-sm card-lift p-5 flex items-center gap-4">
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-base font-bold text-slate-900 truncate">{route.from}</span>
                    <ArrowRight className="h-4 w-4 text-indigo-400 shrink-0 group-hover:translate-x-1 transition-transform" />
                    <span className="text-base font-bold text-slate-900 truncate">{route.to}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{route.duration}</span>
                    <span className="text-slate-300">|</span>
                    <span>{route.buses} buses</span>
                    <span className="text-slate-300">|</span>
                    <span className="star-rating">★ {route.rating}</span>
                  </div>
                </div>
                
                <div className="text-right shrink-0">
                  <p className="text-xs text-slate-400 font-medium">From</p>
                  <p className="text-xl font-black text-indigo-600">₹{route.price}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ──────────────────────────────── FEATURES ──────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="section-tag mb-4">Why BusGo?</span>
            <h2 className="text-3xl font-black text-slate-900 sm:text-4xl">Built for Travelers, by Travelers</h2>
            <p className="mt-4 text-lg text-slate-500 max-w-2xl mx-auto">
              We obsess over every detail so your journey from booking to boarding is absolutely seamless.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="group rounded-2xl border border-slate-100 bg-slate-50 p-7 card-lift hover:bg-white">
                <div className={`mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${color} text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="h-7 w-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
                <p className="text-sm leading-relaxed text-slate-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ──────────────────────────────── OFFER BANNER ──────────────────────────────── */}
      <section className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="relative overflow-hidden rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8"
            style={{ background: 'linear-gradient(135deg,#1e1b4b 0%,#312e81 40%,#059669 100%)' }}>
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: 'radial-gradient(circle at 30% 50%,#a5b4fc,transparent 60%)' }} />
            <div className="relative z-10 text-center md:text-left">
              <p className="text-emerald-300 text-sm font-bold uppercase tracking-wider mb-2">Limited Time</p>
              <h2 className="text-3xl sm:text-4xl font-black text-white mb-3">Get ₹50 off your first booking!</h2>
              <p className="text-indigo-200 max-w-md">
                Use code <span className="font-mono bg-white/20 rounded px-2 py-0.5 text-white font-bold">BUSGO50</span> at checkout. Valid on all routes.
              </p>
            </div>
            <div className="relative z-10 shrink-0 flex flex-col sm:flex-row gap-3">
              <Link to="/offers" className="btn-emerald px-8 py-3.5 text-base font-bold rounded-2xl">
                View All Offers
              </Link>
              <Link to="/search" className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-white/30 px-8 py-3.5 text-base font-bold text-white hover:bg-white/10 transition-colors">
                Book Now <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────── TESTIMONIALS ──────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="section-tag mb-4">❤️ Loved By Travelers</span>
            <h2 className="text-3xl font-black text-slate-900 sm:text-4xl">What Our Passengers Say</h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            {TESTIMONIALS.map(({ name, city, rating, text }) => (
              <div key={name} className="rounded-2xl bg-slate-50 border border-slate-100 p-6 card-lift hover:bg-white">
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-slate-600 mb-5 italic">"{text}"</p>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
                    style={{ background: 'linear-gradient(135deg,#4f46e5,#059669)' }}>
                    {name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{name}</p>
                    <p className="text-xs text-slate-400">{city}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ──────────────────────────────── CTA ──────────────────────────────── */}
      <section className="py-20 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-black text-slate-900 sm:text-5xl mb-5">
            Ready to hit the road?
          </h2>
          <p className="text-lg text-slate-500 max-w-xl mx-auto mb-10">
            Join over 10 million travelers who book with BusGo. Create a free account and manage all your trips in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary px-10 py-4 text-base rounded-2xl">
              <UserPlus className="h-5 w-5" /> Create Free Account
            </Link>
            <Link to="/search" className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 px-10 py-4 text-base font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 transition-all">
              Browse Buses <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

// Helper import
function UserPlus({ className }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
      <line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>
    </svg>
  )
}
