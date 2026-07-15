import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiGetBooking } from '../services/api'
import { Bus, MapPin, Calendar, Clock, CreditCard, User, Hash, Printer, Download, ChevronLeft, Ticket as TicketIcon } from 'lucide-react'

export default function Ticket() {
  const { bookingId: enc } = useParams()
  const id = enc ? decodeURIComponent(enc) : ''
  const [booking, setBooking] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    async function load() {
      setLoading(true)
      setError('')
      try {
        const b = await apiGetBooking(id)
        if (!cancelled) setBooking(b)
      } catch (e) {
        if (!cancelled) {
          setError(e.message || 'Could not load ticket.')
          setBooking(null)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id])
  
  const handlePrint = () => {
    window.print();
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <div className="h-12 w-12 border-4 border-slate-200 border-t-primary-600 rounded-full animate-spin"></div>
        <p className="mt-6 text-slate-500 font-medium">Retrieving your ticket securely...</p>
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="max-w-md mx-auto text-center py-24 space-y-4">
        <div className="mx-auto w-20 h-20 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-6">
          <TicketIcon className="h-10 w-10 opacity-50" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Ticket not found</h2>
        <p className="text-slate-600">The ticket you are looking for may have been removed or the ID is incorrect.</p>
        <div className="pt-4">
          <Link to="/my-bookings" className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors">
            View My Bookings
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 print:m-0 print:space-y-0">
      {/* Header and Actions (Hidden when printing) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden mb-8">
        <div>
          <Link to="/my-bookings" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-primary-600 transition-colors mb-2">
            <ChevronLeft className="h-4 w-4" /> Back to My Trips
          </Link>
          <h1 className="text-3xl font-bold text-slate-900">Your E-Ticket</h1>
        </div>
        <div className="flex gap-3">
          <button onClick={handlePrint} className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 hover:border-slate-300 transition-all">
            <Printer className="h-4 w-4" /> Print
          </button>
          <button className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 hover:shadow-md transition-all">
            <Download className="h-4 w-4" /> Save PDF
          </button>
        </div>
      </div>

      {/* Ticket Container */}
      <div className="relative bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden flex flex-col md:flex-row print:shadow-none print:border-slate-300">
        
        {/* Main Ticket Area */}
        <div className="flex-1 p-0 relative">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 to-indigo-900 text-white p-6 md:p-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm border border-white/10">
                <Bus className="h-6 w-6" />
              </div>
              <span className="font-bold tracking-widest uppercase text-white/90">SpeedyBus Tickets</span>
            </div>
            <div className="text-right">
              <p className="text-xs text-white/60 uppercase tracking-widest mb-1">Boarding Pass</p>
              <div className={`text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm ${
                booking.status === 'Waiting' ? 'bg-amber-500' : 'bg-emerald-500'
              }`}>
                {booking.status === 'Waiting' ? `Waiting (WL${booking.position})` : 'Confirmed'}
              </div>
            </div>
          </div>

          <div className="p-6 md:p-8 space-y-8">
            {/* Journey Section */}
            <div className="flex items-center justify-between relative">
              <div className="flex-1 text-left">
                <p className="text-4xl font-black text-slate-900 tracking-tighter">{booking.source.substring(0, 3).toUpperCase()}</p>
                <p className="text-sm font-medium text-slate-500 mt-1">{booking.source}</p>
              </div>
              
              <div className="flex-1 px-4 flex flex-col items-center">
                <div className="w-full border-t-2 border-dashed border-slate-300 relative">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3 flex flex-col items-center gap-1">
                    <Bus className="h-6 w-6 text-primary-600" />
                  </div>
                </div>
              </div>
              
              <div className="flex-1 text-right">
                <p className="text-4xl font-black text-slate-900 tracking-tighter">{booking.destination.substring(0, 3).toUpperCase()}</p>
                <p className="text-sm font-medium text-slate-500 mt-1">{booking.destination}</p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    <Calendar className="h-3.5 w-3.5" /> Date
                  </div>
                  <p className="font-bold text-slate-900">{new Date(booking.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    <Clock className="h-3.5 w-3.5" /> Time
                  </div>
                  <p className="font-bold text-slate-900">{booking.departureTime}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    <Bus className="h-3.5 w-3.5" /> Bus Details
                  </div>
                  <p className="font-bold text-slate-900">{booking.busNumber}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{booking.busType}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    <User className="h-3.5 w-3.5" /> Seat
                  </div>
                  <div className={`inline-flex items-center justify-center min-w-[3rem] h-8 font-bold rounded-lg border ${
                    booking.status === 'Waiting' 
                      ? 'bg-amber-100 text-amber-800 border-amber-200' 
                      : 'bg-primary-100 text-primary-700 border-primary-200'
                  }`}>
                    {booking.seatNumber}
                  </div>
                </div>
              </div>
            </div>

            {/* Passenger Info */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-100 pb-2">Passenger Information</h3>
              <div className="flex flex-wrap gap-x-12 gap-y-4">
                <div>
                  <p className="text-xs text-slate-500 mb-1">Booking Reference</p>
                  <p className="font-mono text-sm font-bold text-slate-900">{booking.id}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Passenger PIN</p>
                  <p className="font-mono text-sm font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">{booking.passengerPin}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Total Paid</p>
                  <p className="font-bold text-slate-900 text-lg border-b-2 border-emerald-400 inline-block">₹{booking.amount}</p>
                </div>
              </div>
            </div>
            
            <div className="text-xs text-slate-400 bg-blue-50/50 p-4 rounded-xl border border-blue-100/50 flex flex-col gap-1">
              <span className="font-semibold text-slate-600">Important Instructions:</span>
              <p>• Please arrive at the boarding point 15 minutes before departure time.</p>
              <p>• Have your Passenger PIN ready for verification by the conductor.</p>
              <p>• This digital ticket is valid throughout the journey. A physical print is not mandatory.</p>
            </div>
          </div>
        </div>

        {/* Perforated edge divider (Desktop) */}
        <div className="hidden md:flex flex-col relative w-10 shrink-0">
          <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 border-l-[3px] border-dashed border-slate-200"></div>
          {/* Half circles at top and bottom */}
          <div className="absolute -top-5 left-1/2 -translate-x-1/2 w-10 h-10 bg-slate-50 rounded-full border border-slate-200 print:bg-white"></div>
          <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 w-10 h-10 bg-slate-50 rounded-full border border-slate-200 print:bg-white"></div>
        </div>
        
        {/* Perforated edge divider (Mobile) */}
        <div className="md:hidden flex relative h-10">
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t-[3px] border-dashed border-slate-200"></div>
          {/* Half circles at left and right */}
          <div className="absolute top-1/2 -translate-y-1/2 -left-5 w-10 h-10 bg-slate-50 rounded-full border border-slate-200 print:bg-white"></div>
          <div className="absolute top-1/2 -translate-y-1/2 -right-5 w-10 h-10 bg-slate-50 rounded-full border border-slate-200 print:bg-white"></div>
        </div>

        {/* Stub Area */}
        <div className="w-full md:w-64 bg-slate-50 p-6 md:p-8 flex flex-col justify-between shrink-0">
          <div>
            <div className="text-center mb-8">
              <p className="text-sm font-bold text-slate-900 tracking-wider">BOARDING STUB</p>
              <p className="text-[10px] text-slate-400 mt-1 uppercase">To be retained by passenger</p>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-end border-b border-slate-200 pb-2">
                <p className="text-xs font-semibold text-slate-500 uppercase">{booking.status === 'Waiting' ? 'WL Pos' : 'Seat'}</p>
                <p className={`text-2xl font-black ${booking.status === 'Waiting' ? 'text-amber-600' : 'text-primary-600'}`}>{booking.seatNumber}</p>
              </div>
              <div className="flex justify-between items-end border-b border-slate-200 pb-2">
                <p className="text-xs font-semibold text-slate-500 uppercase">PIN</p>
                <p className="font-mono text-sm font-bold">{booking.passengerPin}</p>
              </div>
              <div className="flex justify-between items-end border-b border-slate-200 pb-2">
                <p className="text-xs font-semibold text-slate-500 uppercase">From</p>
                <p className="font-bold text-sm tracking-tight">{booking.source.substring(0, 3).toUpperCase()}</p>
              </div>
              <div className="flex justify-between items-end border-b border-slate-200 pb-2">
                <p className="text-xs font-semibold text-slate-500 uppercase">To</p>
                <p className="font-bold text-sm tracking-tight">{booking.destination.substring(0, 3).toUpperCase()}</p>
              </div>
            </div>
          </div>
          
          {/* Simulated Barcode */}
          <div className="mt-8">
            <div className="w-full h-12 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPgo8cmVjdCB3aWR0aD0iMSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMDAwIiB4PSIwIiAvPgo8cmVjdCB3aWR0aD0iMyIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMDAwIiB4PSI1IiAvPgo8cmVjdCB3aWR0aD0iMSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMDAwIiB4PSIxMCIgLz4KPHJlY3Qgd2lkdGg9IjQiIGhlaWdodD0iMTAwJSIgZmlsbD0iIzAwMCIgeD0iMTMiIC8+CjxyZWN0IHdpZHRoPSIyIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMwMDAiIHg9IjIwIiAvPgo8cmVjdCB3aWR0aD0iNSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMDAwIiB4PSIyNiIgLz4KPHJlY3Qgd2lkdGg9IjEiIGhlaWdodD0iMTAwJSIgZmlsbD0iIzAwMCIgeD0iMzQiIC8+CjxyZWN0IHdpZHRoPSIzIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMwMDAiIHg9IjM4IiAvPgo8cmVjdCB3aWR0aD0iMSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMDAwIiB4PSI0NCIgLz4KPHJlY3Qgd2lkdGg9IjIiIGhlaWdodD0iMTAwJSIgZmlsbD0iIzAwMCIgeD0iNDciIC8+CjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMwMDAiIHg9IjUzIiAvPgo8cmVjdCB3aWR0aD0iMSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMDAwIiB4PSI1OSIgLz4KPHJlY3Qgd2lkdGg9IjMiIGhlaWdodD0iMTAwJSIgZmlsbD0iIzAwMCIgeD0iNjMiIC8+CjxyZWN0IHdpZHRoPSIyIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMwMDAiIHg9IjY4IiAvPgo8cmVjdCB3aWR0aD0iMSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMDAwIiB4PSI3MyIgLz4KPHJlY3Qgd2lkdGg9IjIiIGhlaWdodD0iMTAwJSIgZmlsbD0iIzAwMCIgeD0iNzgiIC8+CjxyZWN0IHdpZHRoPSI1IiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMwMDAiIHg9IjgyIiAvPgo8cmVjdCB3aWR0aD0iMSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMDAwIiB4PSI5MCIgLz4KPHJlY3Qgd2lkdGg9IjQiIGhlaWdodD0iMTAwJSIgZmlsbD0iIzAwMCIgeD0iOTMiIC8+Cjwvc3ZnPg==')] bg-repeat-x opacity-60 mix-blend-multiply"></div>
            <p className="text-center text-[10px] uppercase font-mono text-slate-500 tracking-[0.2em] mt-2">{booking.paymentId}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 justify-center pt-8 print:hidden">
        <Link
          to={`/book/${encodeURIComponent(booking.tripId)}`}
          className="inline-flex rounded-xl bg-white border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-sm transition-all"
        >
          Book another seat for this journey
        </Link>
        <Link
          to="/search"
          className="inline-flex rounded-xl bg-slate-900 border border-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 shadow-md transition-all"
        >
          Plan a new trip
        </Link>
      </div>
    </div>
  )
}
