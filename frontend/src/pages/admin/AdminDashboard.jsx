import { Link } from 'react-router-dom'
import {
  Map, Bus, Users, Armchair, TicketX, LayoutDashboard,
  ChevronRight, TrendingUp, DollarSign, Activity, Calendar
} from 'lucide-react'

const cards = [
  { to: '/admin/routes', title: 'Route Management', desc: 'Create new schedules: source, destination, bus, times, and fare.', icon: Map, color: 'text-indigo-600', bg: 'bg-indigo-50 border-indigo-100' },
  { to: '/admin/buses', title: 'Fleet Diagnostics', desc: 'Bus number, route, crew, capacity, type, engine, tech notes, bookings.', icon: Bus, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-100' },
  { to: '/admin/seats', title: 'Seat Availability', desc: 'Monitor per-trip occupancy: bus, seat number, and statuses.', icon: Armchair, color: 'text-purple-600', bg: 'bg-purple-50 border-purple-100' },
  { to: '/admin/passengers', title: 'Passenger Directory', desc: 'Track registered passengers and robust PIN records.', icon: Users, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-100' },
  { to: '/admin/release', title: 'Release Seats', desc: 'Handle cancellations and return seats to the available pool.', icon: TicketX, color: 'text-rose-600', bg: 'bg-rose-50 border-rose-100' },
]

const stats = [
  { label: 'Today\'s Revenue', value: '₹48,250', change: '+12.5%', desc: 'vs yesterday', icon: DollarSign, color: 'text-emerald-600 bg-emerald-50' },
  { label: 'Active Bookings', value: '142', change: '+8.3%', desc: 'live reservations', icon: Activity, color: 'text-indigo-600 bg-indigo-50' },
  { label: 'Fleet Occupancy', value: '84.2%', change: '+4.1%', desc: 'average capacity', icon: Armchair, color: 'text-purple-600 bg-purple-50' },
  { label: 'Schedules Run', value: '38', change: 'On Time', desc: '100% completion', icon: Calendar, color: 'text-amber-600 bg-amber-50' },
]

export default function AdminDashboard() {
  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-12">
      {/* Premium Header Banner */}
      <div className="relative overflow-hidden rounded-[2rem] p-8 md:p-12 text-white shadow-xl"
        style={{ background: 'linear-gradient(135deg,#1e1b4b 0%,#312e81 50%,#059669 100%)' }}>
        <div className="absolute top-0 right-0 p-8 opacity-[0.08] pointer-events-none transform translate-x-12 -translate-y-12">
          <LayoutDashboard className="w-80 h-80" />
        </div>
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider mb-6">
            🛡️ Secure Admin Session
          </span>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight flex items-center gap-4">
            Control Center
          </h1>
          <p className="mt-4 text-indigo-200 max-w-xl text-base sm:text-lg leading-relaxed">
            Manage fleet operations, analyze system capacity, update schedule grids, and process release actions from the unified console.
          </p>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid gap-5 grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm card-lift flex flex-col justify-between">
              <div className="flex justify-between items-start mb-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{s.label}</span>
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${s.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 leading-none">{s.value}</p>
                <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold">
                  <span className={s.change.startsWith('+') || s.change === 'On Time' ? 'text-emerald-600' : 'text-slate-500'}>
                    {s.change}
                  </span>
                  <span className="text-slate-400">{s.desc}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Modules Grid */}
      <div>
        <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
          <Activity className="h-5 w-5 text-indigo-500" /> Operational Modules
        </h2>
        
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => {
            const Icon = c.icon
            return (
              <Link
                key={c.to}
                to={c.to}
                className="group relative flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg overflow-hidden"
              >
                <div>
                  <div className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl border ${c.bg} ${c.color} group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="h-5.5 w-5.5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">
                    {c.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-500">{c.desc}</p>
                </div>
                
                <div className="mt-6 pt-4 border-t border-slate-50 flex items-center text-xs font-bold text-indigo-600 gap-1 opacity-0 group-hover:opacity-100 transition-all">
                  Access Module <ChevronRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
