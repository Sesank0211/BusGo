import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { ADMIN_USER } from '../services/constants'
import { BusFront, LogIn, Shield, Eye, EyeOff } from 'lucide-react'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/search'
  const preferAdmin = location.state?.admin

  const [role, setRole] = useState(preferAdmin ? 'admin' : 'passenger')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await login(username, password, role)
    setLoading(false)
    if (!res.ok) { setError(res.error || 'Sign in failed.'); return }
    navigate(role === 'admin' ? '/admin' : from, { replace: true })
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center -mt-8 -mx-4 sm:-mx-6 lg:-mx-8">
      <div className="flex w-full max-w-4xl min-h-[540px] rounded-3xl overflow-hidden shadow-2xl shadow-indigo-200">

        {/* Left: Branding Panel */}
        <div className="hidden md:flex w-1/2 flex-col items-center justify-center p-12 text-white relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg,#1e1b4b 0%,#312e81 45%,#059669 100%)' }}>
          <div className="absolute inset-0 opacity-20"
            style={{ backgroundImage: 'radial-gradient(circle at 30% 70%,#a5b4fc,transparent 60%)' }} />
          <div className="relative z-10 text-center">
            <div className="h-20 w-20 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl"
              style={{ background: 'linear-gradient(135deg,#4f46e5,#059669)' }}>
              <BusFront className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-3xl font-black mb-3">Welcome back!</h2>
            <p className="text-indigo-200 leading-relaxed max-w-xs">
              Sign in to view your bookings, manage trips, and access exclusive offers.
            </p>

            <div className="mt-10 space-y-4">
              {[
                '✅ View all your upcoming trips',
                '✅ Download & print e-tickets',
                '✅ Access exclusive member deals',
              ].map(item => (
                <p key={item} className="text-sm text-indigo-200 font-medium">{item}</p>
              ))}
            </div>

            {/* Decorative ticket card */}
            <div className="mt-10 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 p-4 text-left">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white/60 uppercase tracking-wider">Next Trip</span>
                <span className="text-xs font-bold text-emerald-300 bg-emerald-900/50 px-2 py-0.5 rounded-full">Confirmed</span>
              </div>
              <p className="font-black text-lg">HYD → BLR</p>
              <p className="text-xs text-indigo-200 mt-0.5">Tonight · Seat L4 · AC Sleeper</p>
            </div>
          </div>
        </div>

        {/* Right: Login Form */}
        <div className="flex-1 bg-white flex flex-col justify-center p-8 sm:p-12">
          <div className="max-w-sm w-full mx-auto">
            {/* Mobile logo */}
            <div className="md:hidden flex items-center gap-2.5 mb-8">
              <div className="h-10 w-10 rounded-2xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#4f46e5,#059669)' }}>
                <BusFront className="h-5 w-5 text-white" />
              </div>
              <span className="text-2xl font-black grad-text">BusGo</span>
            </div>

            <h1 className="text-2xl font-black text-slate-900 mb-1">Sign in</h1>
            <p className="text-sm text-slate-500 mb-7">Don't have an account? <Link to="/register" className="text-indigo-600 font-semibold hover:underline">Sign up free</Link></p>

            {/* Role Toggle */}
            <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 mb-6">
              {['passenger', 'admin'].map(r => (
                <button key={r} type="button" onClick={() => setRole(r)}
                  className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-sm font-bold transition-all ${role === r ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                  {r === 'admin' ? <Shield className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
                  {r === 'admin' ? 'Administrator' : 'Passenger'}
                </button>
              ))}
            </div>

            {role === 'admin' && (
              <div className="mb-5 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-800">
                <span className="font-bold">Demo admin:</span> <code className="font-mono bg-amber-100 px-1 rounded">{ADMIN_USER}</code> / <code className="font-mono bg-amber-100 px-1 rounded">admin123</code>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="user" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Username</label>
                <input id="user" autoComplete="username" value={username}
                  onChange={e => setUsername(e.target.value)} required
                  placeholder="your_username"
                  className="input-field h-12" />
              </div>
              <div>
                <label htmlFor="pass" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Password</label>
                <div className="relative">
                  <input id="pass" type={showPass ? 'text' : 'password'} autoComplete="current-password"
                    value={password} onChange={e => setPassword(e.target.value)} required
                    placeholder="••••••••"
                    className="input-field h-12 pr-10" />
                  <button type="button" onClick={() => setShowPass(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              {error && (
                <p className="text-sm text-red-600 font-medium bg-red-50 rounded-xl px-4 py-2.5 border border-red-100" role="alert">{error}</p>
              )}
              <button type="submit" disabled={loading} id="login-submit"
                className="btn-primary w-full h-12 rounded-xl text-sm mt-2 disabled:opacity-60 disabled:cursor-not-allowed">
                {loading ? (
                  <><span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin inline-block" /> Signing in…</>
                ) : (
                  <><LogIn className="h-4 w-4" /> Sign In</>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-slate-400">
              By signing in, you agree to our <Link to="#" className="text-indigo-500 hover:underline">Terms of Service</Link> and <Link to="#" className="text-indigo-500 hover:underline">Privacy Policy</Link>.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
