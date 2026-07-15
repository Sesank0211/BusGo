import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { BusFront, UserPlus, Check, User, MapPin, Lock, Phone, Eye, EyeOff } from 'lucide-react'

const STEPS = [
  { id: 1, label: 'Personal Info' },
  { id: 2, label: 'Address' },
  { id: 3, label: 'Account' },
]

const initial = {
  firstName: '', lastName: '', phone: '',
  address: '', postalCode: '', city: '', country: '',
  username: '', password: '',
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(initial)
  const [error, setError] = useState('')
  const [pin, setPin] = useState(null)
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1)
  const [showPass, setShowPass] = useState(false)

  function update(e) {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
  }

  function nextStep(e) {
    e.preventDefault()
    setStep(s => Math.min(s + 1, 3))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    const res = await register(form)
    setLoading(false)
    if (!res.ok) { setError(res.error || 'Registration failed.'); return }
    setPin(res.pin)
  }

  const stepFields = {
    1: [
      { name: 'firstName', label: 'First Name', type: 'text', placeholder: 'John', icon: User },
      { name: 'lastName', label: 'Last Name', type: 'text', placeholder: 'Doe', icon: User },
      { name: 'phone', label: 'Phone Number', type: 'tel', placeholder: '+91 98765 43210', icon: Phone },
    ],
    2: [
      { name: 'address', label: 'Street Address', type: 'text', placeholder: '123 Main St', icon: MapPin },
      { name: 'city', label: 'City', type: 'text', placeholder: 'Hyderabad', icon: MapPin },
      { name: 'postalCode', label: 'Postal Code', type: 'text', placeholder: '500001', icon: MapPin },
      { name: 'country', label: 'Country', type: 'text', placeholder: 'India', icon: MapPin },
    ],
    3: [
      { name: 'username', label: 'Username', type: 'text', placeholder: 'john_doe', icon: User },
      { name: 'password', label: 'Password', type: 'password', placeholder: '••••••••', icon: Lock },
    ],
  }

  if (pin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center -mt-8 -mx-4 sm:-mx-6 lg:-mx-8">
        <div className="max-w-md w-full mx-auto text-center p-8">
          <div className="h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-200"
            style={{ background: 'linear-gradient(135deg,#059669,#10b981)' }}>
            <Check className="h-12 w-12 text-white" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 mb-2">You're registered! 🎉</h1>
          <p className="text-slate-500 mb-8">Your account is ready. Save your Passenger PIN — you'll need it at boarding.</p>

          <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50 p-6 mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-500 mb-2">Your Passenger PIN</p>
            <p className="text-5xl font-black text-indigo-700 tracking-widest font-mono">{pin}</p>
            <p className="text-xs text-indigo-500 mt-3">⚠️ Save this PIN — you'll need it to board your bus</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => navigate('/search')}
              className="btn-primary px-8 py-3.5 rounded-2xl font-bold">
              Browse Buses →
            </button>
            <Link to="/login" className="inline-flex items-center justify-center px-8 py-3.5 rounded-2xl border-2 border-slate-200 font-bold text-slate-700 hover:bg-slate-50 transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center -mt-8 -mx-4 sm:-mx-6 lg:-mx-8">
      <div className="flex w-full max-w-4xl min-h-[560px] rounded-3xl overflow-hidden shadow-2xl shadow-indigo-200">

        {/* Left Panel */}
        <div className="hidden md:flex w-5/12 flex-col justify-between p-10 text-white relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg,#1e1b4b 0%,#312e81 45%,#059669 100%)' }}>
          <div className="absolute inset-0 opacity-20"
            style={{ backgroundImage: 'radial-gradient(circle at 70% 30%,#6ee7b7,transparent 60%)' }} />
          <div className="relative z-10">
            <div className="flex items-center gap-2.5 mb-10">
              <div className="h-10 w-10 rounded-2xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#4f46e5,#059669)' }}>
                <BusFront className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-black">BusGo</span>
            </div>
            <h2 className="text-3xl font-black mb-4 leading-tight">Start your<br />journey today</h2>
            <p className="text-indigo-200 text-sm leading-relaxed">Join 10 million+ travelers who trust BusGo for comfortable, affordable bus travel across India.</p>
          </div>

          {/* Step indicators */}
          <div className="relative z-10 space-y-3">
            {STEPS.map(s => (
              <div key={s.id} className={`flex items-center gap-3 transition-all ${step >= s.id ? 'opacity-100' : 'opacity-40'}`}>
                <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${step > s.id ? 'bg-emerald-500 text-white' : step === s.id ? 'bg-white text-indigo-700' : 'bg-white/20 text-white'}`}>
                  {step > s.id ? <Check className="h-4 w-4" /> : s.id}
                </div>
                <span className={`text-sm font-semibold ${step === s.id ? 'text-white' : 'text-indigo-300'}`}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Form */}
        <div className="flex-1 bg-white flex flex-col justify-center p-8 sm:p-10">
          <div className="max-w-sm w-full mx-auto">
            {/* Mobile logo */}
            <div className="md:hidden flex items-center gap-2.5 mb-6">
              <div className="h-9 w-9 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#4f46e5,#059669)' }}>
                <BusFront className="h-4 w-4 text-white" />
              </div>
              <span className="text-xl font-black grad-text">BusGo</span>
            </div>

            {/* Mobile step bar */}
            <div className="md:hidden flex gap-2 mb-6">
              {STEPS.map(s => (
                <div key={s.id} className={`flex-1 h-1.5 rounded-full transition-all ${step >= s.id ? 'bg-indigo-600' : 'bg-slate-200'}`} />
              ))}
            </div>

            <h1 className="text-2xl font-black text-slate-900 mb-0.5">
              {step === 1 ? 'Personal Info' : step === 2 ? 'Your Address' : 'Create Account'}
            </h1>
            <p className="text-sm text-slate-500 mb-7">Step {step} of 3 — {STEPS[step - 1].label}</p>

            <form onSubmit={step === 3 ? handleSubmit : nextStep} className="space-y-4">
              {(stepFields[step] || []).map(({ name, label, type, placeholder, icon: Icon }) => (
                <div key={name}>
                  <label htmlFor={name} className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">{label}</label>
                  <div className="relative">
                    <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    {name === 'password' ? (
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input id={name} name={name} type={showPass ? 'text' : 'password'} value={form[name]}
                          onChange={update} required placeholder={placeholder}
                          autoComplete="new-password"
                          className="input-field h-12 pl-10 pr-10" />
                        <button type="button" onClick={() => setShowPass(s => !s)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                          {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    ) : (
                      <input id={name} name={name} type={type} value={form[name]}
                        onChange={update} required placeholder={placeholder}
                        autoComplete={name === 'username' ? 'username' : 'on'}
                        className="input-field h-12 pl-10" />
                    )}
                  </div>
                </div>
              ))}

              {error && (
                <p className="text-sm text-red-600 font-medium bg-red-50 rounded-xl px-4 py-2.5 border border-red-100" role="alert">{error}</p>
              )}

              <div className="flex gap-3 pt-2">
                {step > 1 && (
                  <button type="button" onClick={() => setStep(s => s - 1)}
                    className="flex-1 h-12 rounded-xl border-2 border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors">
                    ← Back
                  </button>
                )}
                <button type="submit" disabled={loading} id="register-btn"
                  className="flex-1 btn-primary h-12 rounded-xl text-sm disabled:opacity-60">
                  {loading ? (
                    <><span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Creating…</>
                  ) : step === 3 ? (
                    <><UserPlus className="h-4 w-4" /> Create Account</>
                  ) : (
                    <>Next Step →</>
                  )}
                </button>
              </div>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Already have an account? <Link to="/login" className="text-indigo-600 font-semibold hover:underline">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
