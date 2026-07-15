import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import {
  BusFront, Search, ShieldAlert, LogIn, UserPlus, LogOut,
  User, Ticket, Menu, X, Gift, HelpCircle, Info,
  Phone, Mail, MapPin,
  ChevronDown, Bell
} from 'lucide-react'

export default function Layout() {
  const { session, logout, isAdmin, isPassenger } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const isAdminPage = location.pathname.startsWith('/admin')

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900">
      {/* ── Top Announcement Bar ── */}
      <div style={{ background: 'linear-gradient(90deg,#4f46e5,#059669)' }} className="py-1.5 text-center text-xs font-semibold text-white tracking-wide">
        🎉 Use code <span className="font-mono bg-white/20 px-1.5 py-0.5 rounded mx-1">BUSGO50</span> and save ₹50 on your next booking!
        <Link to="/offers" className="ml-3 underline underline-offset-2 hover:text-emerald-200 transition-colors">View all offers →</Link>
      </div>

      {/* ── Main Header ── */}
      <header className="sticky top-0 z-40 glass border-b border-slate-200/60 shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">

          {/* Logo */}
          <Link to="/" className="group flex items-center gap-2.5 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-lg shadow-indigo-500/30 transition-transform group-hover:scale-110"
              style={{ background: 'linear-gradient(135deg,#4f46e5 0%,#7c3aed 60%,#059669 100%)' }}>
              <BusFront className="h-5 w-5" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-xl font-extrabold tracking-tight grad-text">BusGo</span>
              <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest -mt-0.5">Book Smart · Travel Easy</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/search"
              className={({ isActive }) => `flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>
              <Search className="h-4 w-4" /> Search
            </NavLink>
            <NavLink to="/offers"
              className={({ isActive }) => `flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>
              <Gift className="h-4 w-4" /> Offers
            </NavLink>
            <NavLink to="/help"
              className={({ isActive }) => `flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>
              <HelpCircle className="h-4 w-4" /> Help
            </NavLink>
            {isPassenger && (
              <NavLink to="/my-bookings"
                className={({ isActive }) => `flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>
                <Ticket className="h-4 w-4" /> My Tickets
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin"
                className={({ isActive }) => `flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>
                <ShieldAlert className="h-4 w-4" /> Admin
              </NavLink>
            )}
          </nav>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-2">
            {!session ? (
              <>
                <NavLink to="/login" className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200">
                  <LogIn className="h-4 w-4" /> Sign In
                </NavLink>
                <NavLink to="/register" className="btn-primary h-9 px-4 py-2 text-xs">
                  <UserPlus className="h-4 w-4" /> Sign Up
                </NavLink>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 py-1.5 pl-2 pr-4 shadow-sm">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                    <User className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-semibold text-indigo-800">
                    {isAdmin ? 'Admin' : (session.name?.split(' ')[0] || session.username)}
                  </span>
                </div>
                <button type="button" onClick={logout} title="Sign out"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-500 transition-colors">
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button onClick={() => setMobileOpen(o => !o)}
            className="md:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors">
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white/95 backdrop-blur-md px-4 py-4 space-y-1 shadow-lg">
            {[
              { to: '/search', icon: Search, label: 'Search Buses' },
              { to: '/offers', icon: Gift, label: 'Offers & Deals' },
              { to: '/help', icon: HelpCircle, label: 'Help Center' },
              ...(isPassenger ? [{ to: '/my-bookings', icon: Ticket, label: 'My Tickets' }] : []),
              ...(isAdmin ? [{ to: '/admin', icon: ShieldAlert, label: 'Admin Panel' }] : []),
            ].map(({ to, icon: Icon, label }) => (
              <NavLink key={to} to={to} onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-100'}`}>
                <Icon className="h-4 w-4" /> {label}
              </NavLink>
            ))}
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              {!session ? (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 h-10 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
                    <LogIn className="h-4 w-4" /> Sign In
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)}
                    className="btn-primary h-10 w-full justify-center">
                    <UserPlus className="h-4 w-4" /> Sign Up Free
                  </Link>
                </>
              ) : (
                <button onClick={() => { logout(); setMobileOpen(false); }}
                  className="flex items-center justify-center gap-2 h-10 rounded-xl border border-red-200 bg-red-50 text-sm font-semibold text-red-600 hover:bg-red-100 transition-colors">
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ── Page Content ── */}
      <main className={`mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 ${isAdminPage ? 'max-w-full px-0 py-0' : ''}`}>
        <Outlet />
      </main>

      {/* ── Mega Footer ── */}
      <footer className="bg-slate-900 text-slate-300 mt-auto">
        {/* Top footer */}
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl"
                  style={{ background: 'linear-gradient(135deg,#4f46e5 0%,#059669 100%)' }}>
                  <BusFront className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-extrabold text-white">BusGo</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-400 mb-5">
                India's smartest bus booking platform. Book tickets instantly, travel comfortably, and save more every trip.
              </p>
              <div className="flex gap-3">
                <a href="#" aria-label="Facebook" className="h-9 w-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-indigo-600 hover:text-white transition-all">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                  </svg>
                </a>
                <a href="#" aria-label="Twitter" className="h-9 w-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-indigo-600 hover:text-white transition-all">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/>
                  </svg>
                </a>
                <a href="#" aria-label="Instagram" className="h-9 w-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-indigo-600 hover:text-white transition-all">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                  </svg>
                </a>
              </div>
            </div>

            {/* Company */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Company</h3>
              <ul className="space-y-2.5">
                {[
                  { to: '/about', label: 'About Us' },
                  { to: '/offers', label: 'Offers & Deals' },
                  { to: '#', label: 'Careers' },
                  { to: '#', label: 'Press' },
                  { to: '#', label: 'Blog' },
                ].map(({ to, label }) => (
                  <li key={label}>
                    <Link to={to} className="text-sm text-slate-400 hover:text-indigo-300 transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Support</h3>
              <ul className="space-y-2.5">
                {[
                  { to: '/help', label: 'Help Center' },
                  { to: '#', label: 'Cancellation Policy' },
                  { to: '#', label: 'Refund Status' },
                  { to: '#', label: 'Terms of Service' },
                  { to: '#', label: 'Privacy Policy' },
                ].map(({ to, label }) => (
                  <li key={label}>
                    <Link to={to} className="text-sm text-slate-400 hover:text-indigo-300 transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Contact Us</h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3 text-sm text-slate-400">
                  <Phone className="h-4 w-4 mt-0.5 text-indigo-400 shrink-0" />
                  <span>1800-200-BUSGO (Toll Free)<br />Mon–Sat, 8AM – 10PM</span>
                </li>
                <li className="flex items-start gap-3 text-sm text-slate-400">
                  <Mail className="h-4 w-4 mt-0.5 text-indigo-400 shrink-0" />
                  <span>support@busgo.in</span>
                </li>
                <li className="flex items-start gap-3 text-sm text-slate-400">
                  <MapPin className="h-4 w-4 mt-0.5 text-indigo-400 shrink-0" />
                  <span>123 Tech Park, Hyderabad,<br />Telangana 500081</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-800">
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-slate-500">© {new Date().getFullYear()} BusGo Ticketing Pvt. Ltd. All rights reserved.</p>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              All systems operational
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
