import { Link } from 'react-router-dom'
import { BusFront, Users, TrendingUp, Bus, MapPin, Heart, Shield, Zap, ArrowRight } from 'lucide-react'

const STATS = [
  { value: '10M+', label: 'Happy Passengers' },
  { value: '5,000+', label: 'Routes Covered' },
  { value: '75+', label: 'Cities Served' },
  { value: '500+', label: 'Bus Partners' },
]

const VALUES = [
  { icon: Shield, title: 'Safety First', desc: 'We partner only with operators who meet our strict safety and maintenance standards.', color: 'from-indigo-500 to-purple-500' },
  { icon: Heart, title: 'Passenger First', desc: 'Every feature we build starts with one question: does this make the passenger\'s journey better?', color: 'from-rose-500 to-pink-500' },
  { icon: Zap, title: 'Speed & Reliability', desc: 'Fast search, instant booking confirmation, and real-time seat updates — always.', color: 'from-amber-500 to-orange-500' },
]

const TEAM = [
  { name: 'Aditya Sharma', role: 'CEO & Co-Founder', initials: 'AS', color: 'from-indigo-500 to-purple-500' },
  { name: 'Priya Menon', role: 'CTO & Co-Founder', initials: 'PM', color: 'from-emerald-500 to-teal-500' },
  { name: 'Rajan Gupta', role: 'Head of Operations', initials: 'RG', color: 'from-amber-500 to-orange-500' },
  { name: 'Sneha Patel', role: 'Head of Design', initials: 'SP', color: 'from-rose-500 to-pink-500' },
]

const MILESTONES = [
  { year: '2019', event: 'BusGo founded with 5 routes in Hyderabad' },
  { year: '2020', event: 'Expanded to 3 states and 100K+ bookings' },
  { year: '2021', event: 'Launched real-time seat selection feature' },
  { year: '2022', event: 'Crossed 1 million happy passengers' },
  { year: '2023', event: 'Partnered with 200+ national bus operators' },
  { year: '2026', event: '10M+ passengers & counting 🚀' },
]

export default function AboutUs() {
  return (
    <div className="space-y-0 pb-12 -mt-8">

      {/* Hero */}
      <section className="relative overflow-hidden py-20 sm:py-28 px-4 sm:px-6 lg:px-8 text-center"
        style={{ background: 'linear-gradient(135deg,#1e1b4b 0%,#312e81 50%,#059669 100%)' }}>
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 25% 75%,#a5b4fc,transparent 60%), radial-gradient(circle at 75% 25%,#6ee7b7,transparent 60%)' }} />
        <div className="relative z-10 mx-auto max-w-3xl">
          <div className="h-20 w-20 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl"
            style={{ background: 'linear-gradient(135deg,#4f46e5,#059669)' }}>
            <BusFront className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-5xl sm:text-6xl font-black text-white mb-5">Our Story</h1>
          <p className="text-lg text-indigo-200 leading-relaxed max-w-2xl mx-auto">
            BusGo was born out of a simple frustration — booking a bus ticket in India shouldn't be so complicated.
            We set out to build the most seamless, affordable, and reliable bus booking platform in the country.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl grid grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map(({ value, label }) => (
            <div key={label} className="text-center">
              <p className="text-4xl font-black grad-text mb-2">{value}</p>
              <p className="text-sm font-semibold text-slate-500">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mission */}
      <section className="bg-slate-50 py-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl flex flex-col lg:flex-row gap-12 items-center">
          <div className="flex-1">
            <span className="section-tag mb-4">🎯 Our Mission</span>
            <h2 className="text-3xl font-black text-slate-900 mb-5">Making India's roads more connected</h2>
            <p className="text-slate-600 leading-relaxed mb-6">
              We believe that safe, affordable, and comfortable bus travel should be accessible to everyone across India — from metros to tier-3 cities. By connecting passengers with the best bus operators, we're reducing the friction in travel planning.
            </p>
            <p className="text-slate-600 leading-relaxed">
              Our technology platform serves thousands of passengers daily, ensuring they can find, compare, and book bus tickets in seconds — not hours.
            </p>
          </div>
          <div className="flex-1 grid grid-cols-2 gap-4">
            {[
              { icon: Bus, label: 'Smart Search', color: 'from-indigo-100 to-indigo-200' },
              { icon: Users, label: 'Trusted Platform', color: 'from-emerald-100 to-emerald-200' },
              { icon: TrendingUp, label: 'Best Prices', color: 'from-amber-100 to-amber-200' },
              { icon: MapPin, label: 'All Routes', color: 'from-purple-100 to-purple-200' },
            ].map(({ icon: Icon, label, color }) => (
              <div key={label} className={`rounded-2xl bg-gradient-to-br ${color} p-6 flex flex-col items-center justify-center gap-3 aspect-square`}>
                <Icon className="h-8 w-8 text-slate-700" />
                <span className="text-sm font-bold text-slate-700 text-center">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <span className="section-tag mb-4">💡 What We Stand For</span>
            <h2 className="text-3xl font-black text-slate-900">Our Core Values</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="rounded-2xl border border-slate-100 bg-slate-50 p-8 card-lift text-center">
                <div className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mx-auto mb-5 shadow-lg`}>
                  <Icon className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-3">{title}</h3>
                <p className="text-sm leading-relaxed text-slate-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-slate-50 py-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-12">
            <span className="section-tag mb-4">📅 Our Journey</span>
            <h2 className="text-3xl font-black text-slate-900">How We Got Here</h2>
          </div>
          <div className="relative">
            <div className="absolute left-16 top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-500 to-emerald-500" />
            <div className="space-y-8">
              {MILESTONES.map(({ year, event }) => (
                <div key={year} className="flex items-start gap-6">
                  <div className="w-32 text-right shrink-0">
                    <span className="text-sm font-black text-indigo-600 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-lg inline-block">{year}</span>
                  </div>
                  <div className="relative -mt-0.5">
                    <div className="absolute -left-2 top-2.5 h-4 w-4 rounded-full bg-gradient-to-br from-indigo-500 to-emerald-500 border-2 border-white shadow-md" />
                  </div>
                  <div className="bg-white rounded-xl border border-slate-100 shadow-sm px-5 py-4 flex-1 -ml-1">
                    <p className="text-sm font-semibold text-slate-700">{event}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="bg-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <span className="section-tag mb-4">👥 The Team</span>
            <h2 className="text-3xl font-black text-slate-900">People Behind BusGo</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
            {TEAM.map(({ name, role, initials, color }) => (
              <div key={name} className="text-center rounded-2xl border border-slate-100 bg-slate-50 p-6 card-lift">
                <div className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mx-auto mb-4 text-xl font-black text-white shadow-md`}>
                  {initials}
                </div>
                <p className="font-bold text-slate-900 text-sm">{name}</p>
                <p className="text-xs text-slate-400 mt-1">{role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-black text-slate-900 mb-5">Ready to travel with us?</h2>
          <p className="text-slate-500 mb-8">Join 10 million+ travelers and experience the smartest way to book bus tickets.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/search" className="btn-primary px-8 py-3.5 rounded-2xl text-base font-bold">
              Search Buses <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/help" className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl border-2 border-slate-200 font-bold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 transition-all text-base">
              Visit Help Center
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
