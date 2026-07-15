import { Link } from 'react-router-dom'
import { Gift, Copy, Check, Clock, Zap, Star, Bus, Tag, ArrowRight } from 'lucide-react'
import { useState } from 'react'

const OFFERS = [
  {
    code: 'BUSGO50', discount: '₹50 OFF', desc: 'Get ₹50 off on your first booking. Valid on all routes and bus types.',
    min: '₹300', validity: 'Jul 31, 2026', category: 'New User', color: 'from-indigo-500 to-purple-600', badge: '🎉 New User',
  },
  {
    code: 'ACRIDE20', discount: '20% OFF', desc: 'Save 20% on all AC bus bookings. Enjoy a comfortable cooled journey.',
    min: '₹500', validity: 'Aug 15, 2026', category: 'AC Buses', color: 'from-cyan-500 to-blue-600', badge: '❄️ AC Special',
  },
  {
    code: 'WEEKEND30', discount: '₹30 OFF', desc: 'Weekend getaway special! Book for Fri–Sun travel and save ₹30.',
    min: '₹400', validity: 'Every Weekend', category: 'Weekend', color: 'from-amber-500 to-orange-500', badge: '🌅 Weekend',
  },
  {
    code: 'SLEEPER15', discount: '15% OFF', desc: 'Book a sleeper seat and travel in style with 15% off the fare.',
    min: '₹600', validity: 'Aug 31, 2026', category: 'Sleeper', color: 'from-purple-500 to-pink-500', badge: '🌙 Sleeper',
  },
  {
    code: 'LOYAL100', discount: '₹100 OFF', desc: 'Exclusive offer for passengers with 5+ bookings. You\'ve earned it!',
    min: '₹700', validity: 'Sep 30, 2026', category: 'Loyalty', color: 'from-emerald-500 to-teal-500', badge: '⭐ Loyalty',
  },
  {
    code: 'HYDER25', discount: '25% OFF', desc: 'Special discount for all routes originating from Hyderabad.',
    min: '₹350', validity: 'Aug 10, 2026', category: 'City', color: 'from-rose-500 to-red-500', badge: '🏙️ Hyderabad',
  },
]

const TIPS = [
  { icon: Clock, title: 'Book Early', desc: 'Fares are lowest when booked 7+ days in advance.' },
  { icon: Star, title: 'Check Ratings', desc: 'Higher-rated buses often have fewer delays and better comfort.' },
  { icon: Bus, title: 'Flexible Dates', desc: 'Mid-week travel is usually 20-30% cheaper than weekends.' },
]

function CouponCard({ offer }) {
  const [copied, setCopied] = useState(false)

  function copyCode() {
    navigator.clipboard.writeText(offer.code).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden card-lift">
      {/* Color header */}
      <div className={`bg-gradient-to-r ${offer.color} px-5 py-4 text-white`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold bg-white/20 px-2.5 py-1 rounded-full">{offer.badge}</span>
          <span className="text-2xl font-black">{offer.discount}</span>
        </div>
        <p className="text-sm text-white/90 leading-relaxed">{offer.desc}</p>
      </div>

      {/* Details */}
      <div className="px-5 py-4">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
          <span>Min. booking: <strong className="text-slate-700">{offer.min}</strong></span>
          <span className="text-slate-300">·</span>
          <span>Valid till: <strong className="text-slate-700">{offer.validity}</strong></span>
        </div>

        {/* Code + copy */}
        <div className="flex items-center gap-2">
          <div className="flex-1 rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50 px-4 py-2.5 flex items-center justify-between">
            <code className="text-sm font-black text-indigo-700 tracking-widest">{offer.code}</code>
            <button onClick={copyCode}
              className="ml-3 text-indigo-500 hover:text-indigo-700 transition-colors">
              {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
          <Link to="/search" className="btn-primary px-4 py-2.5 rounded-xl text-xs whitespace-nowrap">
            Book <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function Offers() {
  const [filter, setFilter] = useState('All')
  const categories = ['All', ...new Set(OFFERS.map(o => o.category))]
  const filtered = filter === 'All' ? OFFERS : OFFERS.filter(o => o.category === filter)

  return (
    <div className="space-y-12 pb-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl px-6 py-14 sm:py-20 text-center"
        style={{ background: 'linear-gradient(135deg,#1e1b4b 0%,#312e81 50%,#059669 100%)' }}>
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 80%,#a5b4fc,transparent 60%)' }} />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/20 px-4 py-1.5 mb-6">
            <Gift className="h-4 w-4 text-amber-300" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">Exclusive Deals</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white mb-4">Offers & Deals 🎁</h1>
          <p className="text-indigo-200 max-w-xl mx-auto">Save more on every trip. Copy a coupon code and apply it at checkout.</p>
        </div>
      </section>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {categories.map(cat => (
          <button key={cat} onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${filter === cat ? 'text-white shadow-md' : 'bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600'}`}
            style={filter === cat ? { background: 'linear-gradient(135deg,#4f46e5,#059669)' } : {}}>
            {cat}
          </button>
        ))}
      </div>

      {/* Offer Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map(offer => <CouponCard key={offer.code} offer={offer} />)}
      </div>

      {/* Tips */}
      <section className="bg-slate-50 rounded-3xl p-8 sm:p-12">
        <h2 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-2">
          <Zap className="h-6 w-6 text-indigo-500" /> Pro Tips to Save More
        </h2>
        <div className="grid gap-5 sm:grid-cols-3">
          {TIPS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
              <div className="h-12 w-12 rounded-2xl flex items-center justify-center mb-4"
                style={{ background: 'linear-gradient(135deg,#eef2ff,#d1fae5)' }}>
                <Icon className="h-6 w-6 text-indigo-600" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1">{title}</h3>
              <p className="text-sm text-slate-500">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
