import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  HelpCircle, Search, ChevronDown, ChevronUp,
  RotateCcw, CreditCard, Ticket, Bus, User, MessageSquare,
  Phone, Mail, Clock
} from 'lucide-react'

const TOPICS = [
  { icon: Ticket, label: 'Booking Help', color: 'text-indigo-600 bg-indigo-50' },
  { icon: RotateCcw, label: 'Cancellations', color: 'text-red-600 bg-red-50' },
  { icon: CreditCard, label: 'Payments & Refunds', color: 'text-emerald-600 bg-emerald-50' },
  { icon: Bus, label: 'Bus Info', color: 'text-amber-600 bg-amber-50' },
  { icon: User, label: 'Account', color: 'text-purple-600 bg-purple-50' },
  { icon: MessageSquare, label: 'Feedback', color: 'text-blue-600 bg-blue-50' },
]

const FAQS = [
  {
    q: 'How do I book a bus ticket on BusGo?',
    a: 'Go to the Search page, enter your source city, destination, and date. Browse available buses, select your preferred one, choose your seat(s), and complete the payment. You\'ll receive an e-ticket instantly.',
  },
  {
    q: 'Can I cancel my booking and get a refund?',
    a: 'Yes! You can cancel your booking up to 2 hours before departure. Refunds are processed within 3-5 business days to your original payment method. Cancellation charges may apply based on how far in advance you cancel.',
  },
  {
    q: 'What is a Passenger PIN and why do I need it?',
    a: 'A Passenger PIN is your unique boarding identifier assigned during registration. The bus conductor will ask for your PIN to verify your identity at boarding. Keep it handy on your device or note it down.',
  },
  {
    q: 'How do I select specific seats?',
    a: 'During the booking process, you\'ll see a visual seat map of the bus. Green seats are available, grey are booked. Click on any available seat to select it. You can select multiple seats if booking for a group.',
  },
  {
    q: 'What happens if my preferred bus is full?',
    a: 'If a bus is full, you can join the waitlist. If another passenger cancels, you\'ll automatically be assigned their seat and notified immediately via the app.',
  },
  {
    q: 'Is my payment information secure?',
    a: 'Absolutely. BusGo uses bank-grade 256-bit SSL encryption for all transactions. We never store your full card details on our servers. All payments are processed through certified payment gateways.',
  },
  {
    q: 'Can I print my ticket?',
    a: 'Yes! Open your ticket from "My Trips" and click the Print button. A printable version optimized for A4 paper will open. However, your digital e-ticket on the app is completely valid for boarding.',
  },
  {
    q: 'What if my bus is delayed or cancelled by the operator?',
    a: 'In the rare case of operator cancellation, you\'ll receive an automatic full refund within 24 hours. Our support team will also contact you to help you find an alternative bus.',
  },
]

function FAQItem({ q, a, index }) {
  const [open, setOpen] = useState(index === 0)
  return (
    <div className={`rounded-2xl border transition-all ${open ? 'border-indigo-200 bg-indigo-50/50' : 'border-slate-100 bg-white'}`}>
      <button className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left" onClick={() => setOpen(o => !o)}>
        <span className={`font-semibold text-sm ${open ? 'text-indigo-700' : 'text-slate-800'}`}>{q}</span>
        {open
          ? <ChevronUp className="h-5 w-5 text-indigo-500 shrink-0" />
          : <ChevronDown className="h-5 w-5 text-slate-400 shrink-0" />}
      </button>
      {open && (
        <div className="px-6 pb-5">
          <p className="text-sm leading-relaxed text-slate-600">{a}</p>
        </div>
      )}
    </div>
  )
}

export default function HelpCenter() {
  const [search, setSearch] = useState('')
  const filtered = FAQS.filter(f => f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-12 pb-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl px-6 py-16 text-center"
        style={{ background: 'linear-gradient(135deg,#1e1b4b,#312e81 50%,#059669)' }}>
        <div className="relative z-10">
          <h1 className="text-4xl sm:text-5xl font-black text-white mb-4">Help Center 🤝</h1>
          <p className="text-indigo-200 mb-8 max-w-lg mx-auto">Find answers to common questions or get in touch with our support team.</p>

          {/* Search */}
          <div className="relative max-w-lg mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search for help topics..."
              className="w-full h-14 pl-12 pr-4 rounded-2xl bg-white text-slate-900 text-sm font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 shadow-xl" />
          </div>
        </div>
      </section>

      {/* Quick Topics */}
      {!search && (
        <section>
          <h2 className="text-2xl font-black text-slate-900 mb-6">Browse by Topic</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {TOPICS.map(({ icon: Icon, label, color }) => (
              <button key={label} onClick={() => setSearch(label)}
                className="flex flex-col items-center gap-3 rounded-2xl bg-white border border-slate-100 shadow-sm p-5 card-lift text-center">
                <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-xs font-bold text-slate-700">{label}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* FAQs */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <HelpCircle className="h-6 w-6 text-indigo-500" />
            {search ? `Results for "${search}"` : 'Frequently Asked Questions'}
          </h2>
          {search && (
            <button onClick={() => setSearch('')} className="text-sm text-indigo-600 font-semibold hover:underline">
              Clear search
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center">
            <HelpCircle className="h-10 w-10 text-slate-300 mx-auto mb-4" />
            <p className="font-bold text-slate-700 mb-1">No results found</p>
            <p className="text-slate-400 text-sm">Try a different search term or contact our support team.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((faq, i) => <FAQItem key={i} {...faq} index={i} />)}
          </div>
        )}
      </section>

      {/* Contact */}
      <section className="grid sm:grid-cols-3 gap-5">
        {[
          { icon: Phone, title: 'Call Us', desc: '1800-200-BUSGO', sub: 'Mon–Sat, 8AM–10PM', link: 'tel:+1800200', cta: 'Call Now', color: 'from-indigo-500 to-purple-500' },
          { icon: Mail, title: 'Email Support', desc: 'support@busgo.in', sub: 'Reply within 4 hours', link: 'mailto:support@busgo.in', cta: 'Send Email', color: 'from-emerald-500 to-teal-500' },
          { icon: Clock, title: 'Live Chat', desc: 'Chat with us now', sub: '24/7 availability', link: '#', cta: 'Start Chat', color: 'from-amber-500 to-orange-500' },
        ].map(({ icon: Icon, title, desc, sub, link, cta, color }) => (
          <div key={title} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 text-center card-lift">
            <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mx-auto mb-4 shadow-md`}>
              <Icon className="h-7 w-7 text-white" />
            </div>
            <h3 className="font-bold text-slate-900 mb-1">{title}</h3>
            <p className="text-sm font-semibold text-slate-700 mb-0.5">{desc}</p>
            <p className="text-xs text-slate-400 mb-5">{sub}</p>
            <a href={link} className="btn-primary w-full justify-center rounded-xl py-2.5 text-sm">{cta}</a>
          </div>
        ))}
      </section>
    </div>
  )
}
