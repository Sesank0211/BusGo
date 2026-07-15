import { useEffect, useState, useRef } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { BASE, apiCreateBooking, apiGetTrip, apiJoinWaitingList } from '../services/api'
import { getSeatLayout } from '../services/constants'
import { ChevronLeft, Info, Calendar, Clock, MapPin, Bus, ShieldCheck, Armchair, AlertTriangle } from 'lucide-react'
import Card from '../components/ui/Card'
import io from 'socket.io-client'

export default function BookTrip() {
  const { tripId: encoded } = useParams()
  const tripId = encoded ? decodeURIComponent(encoded) : ''
  const [trip, setTrip] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [loadingTrip, setLoadingTrip] = useState(true)
  const { session, isPassenger } = useAuth()
  const navigate = useNavigate()
  
  const [selected, setSelected] = useState(() => new Set())
  const [lockedSeats, setLockedSeats] = useState(new Map()) // seatNumber -> ownerId
  const [bookedSeats, setBookedSeats] = useState(new Set())
  const [wlCount, setWlCount] = useState(0)
  
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState('')
  const socketRef = useRef(null)
  const selectedRef = useRef(selected)
  const [socketId, setSocketId] = useState(null)

  useEffect(() => {
    selectedRef.current = selected
  }, [selected])

  // Load initial trip details
  useEffect(() => {
    if (!tripId) return
    let cancelled = false
    async function load() {
      setLoadingTrip(true)
      setLoadError('')
      try {
        const t = await apiGetTrip(tripId)
        if (!cancelled) {
          setTrip(t)
          setWlCount(t.waitingListCount || 0)
          setBookedSeats(new Set(t.bookedSeats || []))
          setSelected(new Set())
        }
      } catch (e) {
        if (!cancelled) {
          setLoadError(e.message || 'Failed to load trip.')
          setTrip(null)
        }
      } finally {
        if (!cancelled) setLoadingTrip(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [tripId])

  // Socket connection and listener setup
  useEffect(() => {
    if (!tripId) return

    const s = io(BASE, { transports: ['websocket', 'polling'] })
    socketRef.current = s

    const syncSeatStates = () => {
      if (s.connected) {
        s.emit('joinTrip', { tripId })
      }
    }

    s.on('connect', () => {
      setSocketId(s.id)
      syncSeatStates()
    })

    s.on('currentSeatStates', ({ locked, booked }) => {
      setLockedSeats(new Map(locked.map((l) => [Number(l.seatNumber), l.ownerId])))
      setBookedSeats(new Set(booked.map((n) => Number(n))))
      setSelected((prev) => {
        const ownLocks = new Set(
          locked.filter((l) => l.ownerId === s.id).map((l) => Number(l.seatNumber))
        )
        if (ownLocks.size === 0) return prev.size === 0 ? prev : new Set()
        return ownLocks
      })
    })

    s.on('seatLocked', ({ seatNumber, ownerId }) => {
      const seat = Number(seatNumber)
      setLockedSeats((prev) => {
        const next = new Map(prev)
        next.set(seat, ownerId)
        return next
      })
      if (ownerId === s.id) {
        setSelected((prev) => {
          const next = new Set(prev)
          next.add(seat)
          return next
        })
        setError('')
      }
    })

    s.on('seatUnlocked', ({ seatNumber }) => {
      const seat = Number(seatNumber)
      setLockedSeats((prev) => {
        const next = new Map(prev)
        next.delete(seat)
        return next
      })
      setSelected((prev) => {
        if (!prev.has(seat)) return prev
        const next = new Set(prev)
        next.delete(seat)
        return next
      })
    })

    s.on('seatBooked', ({ seatNumbers }) => {
      setBookedSeats(prev => {
        const next = new Set(prev)
        seatNumbers.forEach(n => next.add(n))
        return next
      })
      setLockedSeats(prev => {
        const next = new Map(prev)
        seatNumbers.forEach(n => next.delete(n))
        return next
      })
      // If someone else booked our selected seats, remove them
      setSelected(prev => {
        const next = new Set(prev)
        let removedSome = false
        seatNumbers.forEach(n => {
          if (next.has(n)) {
            next.delete(n)
            removedSome = true
          }
        })
        if (removedSome) {
          setError('Some of your selected seats were just booked by another passenger.')
        }
        return next
      })
    })

    s.on('lockError', ({ seatNumber, message }) => {
      const seat = Number(seatNumber)
      setError(message || `Failed to lock seat ${seat}`)
      setSelected((prev) => {
        if (!prev.has(seat)) return prev
        const next = new Set(prev)
        next.delete(seat)
        return next
      })
      syncSeatStates()
    })

    return () => {
      selectedRef.current.forEach((seat) => {
        s.emit('unlockSeat', { tripId, seatNumber: seat })
      })
      s.emit('leaveTrip', { tripId })
      s.disconnect()
      socketRef.current = null
      setSocketId(null)
    }
  }, [tripId])

  const layout = trip ? getSeatLayout(trip.bus.totalSeats) : []
  const selectedList = [...selected].sort((a, b) => a - b)
  const isBusFull = bookedSeats.size === (trip?.bus?.totalSeats ?? 0)
  
  const freeCount = trip ? trip.bus.totalSeats - bookedSeats.size : 0
  const maxPick = Math.min(10, freeCount)

  function toggleSeat(seat) {
    if (!trip || bookedSeats.has(seat)) return

    const activeSocket = socketRef.current
    if (!activeSocket?.connected) {
      setError('Connection lost. Please wait a moment and try again.')
      return
    }

    // Check if locked by someone else
    const lockOwner = lockedSeats.get(seat)
    if (lockOwner && lockOwner !== activeSocket.id) {
      setError('This seat is temporarily locked by another customer.')
      return
    }

    setError('')
    if (selected.has(seat)) {
      activeSocket.emit('unlockSeat', { tripId, seatNumber: seat })
      return
    }

    if (selected.size >= maxPick) {
      setError(`You can select at most ${maxPick} seats.`)
      return
    }

    activeSocket.emit('lockSeat', { tripId, seatNumber: seat })
  }

  async function handlePay() {
    if (selected.size === 0) {
      setError('Select at least one seat.')
      return
    }
    setError('')
    setPaying(true)
    try {
      const seatNumbers = [...selected].sort((a, b) => a - b)
      const res = await apiCreateBooking({ tripId, seatNumbers })
      if (!res.ok) {
        setError(res.error || 'Booking failed.')
        return
      }
      const n = res.bookings?.length ?? 1
      if (n > 1) {
        navigate('/my-bookings', { replace: true })
      } else {
        navigate(`/ticket/${encodeURIComponent(res.booking.id)}`, { replace: true })
      }
    } catch (e) {
      setError(e.message || 'Booking failed.')
    } finally {
      setPaying(false)
    }
  }

  async function handleJoinWaitingList() {
    setError('')
    setPaying(true)
    try {
      const res = await apiJoinWaitingList(tripId)
      if (!res.ok) {
        setError(res.error || 'Failed to join waiting list.')
        return
      }
      navigate(`/ticket/${encodeURIComponent(res.booking.id)}`, { replace: true })
    } catch (e) {
      setError(e.message || 'Failed to join waiting list.')
    } finally {
      setPaying(false)
    }
  }

  if (loadingTrip) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="h-12 w-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-500 font-medium">Preparing seat map...</p>
      </div>
    )
  }

  if (loadError || !trip) {
    return (
      <div className="max-w-md mx-auto text-center mt-12 space-y-4">
        <div className="mx-auto w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center">
          <Info className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Trip not found</h2>
        <p className="text-slate-600">{loadError}</p>
        <Link to="/search" className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-700">
          Back to search
        </Link>
      </div>
    )
  }

  if (!isPassenger) {
    return (
      <div className="max-w-md mx-auto mt-12 bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
        <div className="bg-primary-600 p-6 text-center text-white">
          <ShieldCheck className="h-12 w-12 mx-auto mb-4 opacity-90" />
          <h2 className="text-2xl font-bold mb-2">Sign in required</h2>
          <p className="text-primary-100">You need a passenger account to book tickets.</p>
        </div>
        <div className="p-6">
          <Link
            to="/login"
            state={{ from: `/book/${encodeURIComponent(tripId)}` }}
            className="w-full flex items-center justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            Sign in to continue
          </Link>
        </div>
      </div>
    )
  }

  const totalFare = selected.size * trip.fare

  return (
    <div className="space-y-6">
      <Link to="/search" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors">
        <ChevronLeft className="h-4 w-4" /> Back to search results
      </Link>
      
      <div className="flex justify-between items-end border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Select Seats</h1>
          <p className="mt-2 text-slate-500 max-w-2xl">
            {isBusFull 
              ? 'This bus is fully booked. You can join the waiting list below.' 
              : `Click on available seats to select them. You can select up to ${maxPick} seats in one booking.`
            }
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Seat Layout Map */}
        <div className="flex-1 w-full bg-white rounded-[2rem] border border-slate-200 p-8 shadow-sm relative overflow-hidden">
          {/* Subtle decor */}
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
            <Bus className="w-64 h-64 text-indigo-900" />
          </div>
          
          <div className="relative z-10">
            {/* Legend */}
            <div className="flex flex-wrap items-center justify-center gap-6 mb-10 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <div className="w-6 h-6 rounded-md bg-white border-2 border-slate-200 shadow-sm"></div>
                Available
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <div className="w-6 h-6 rounded-md bg-indigo-600 shadow-sm"></div>
                Selected
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <div className="w-6 h-6 rounded-md bg-slate-100 border border-slate-200 shadow-sm flex items-center justify-center text-[10px] text-slate-400">✕</div>
                Booked
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <div className="w-6 h-6 rounded-md bg-amber-50 border border-amber-300 shadow-sm animate-pulse"></div>
                Locked
              </div>
            </div>

            {/* Bus Frame */}
            <div className="max-w-[340px] mx-auto border-[3px] border-slate-300 rounded-[3rem] p-6 pt-10 pb-12 bg-slate-50/50 shadow-inner relative">
              {/* Steering Wheel Area */}
              <div className="flex justify-end mb-10 border-b-2 border-slate-200 pb-6">
                <div className="w-10 h-10 border-4 border-slate-400 rounded-full flex items-center justify-center">
                  <div className="w-6 h-1 bg-slate-400 rotate-45"></div>
                </div>
              </div>

              {/* Seats Matrix */}
              <div className="flex flex-col gap-4">
                {layout.map((row, ri) => (
                  <div key={ri} className="flex justify-between items-center relative">
                    <div className="flex gap-3">
                      {row.slice(0, Math.ceil(row.length / 2)).map(renderSeat)}
                    </div>
                    
                    <div className="text-[10px] text-slate-300 font-bold uppercase tracking-widest absolute left-1/2 -translate-x-1/2">
                      <div className="h-1 w-1 bg-slate-200 rounded-full my-1"></div>
                      <div className="h-1 w-1 bg-slate-200 rounded-full my-1"></div>
                    </div>

                    <div className="flex gap-3">
                      {row.slice(Math.ceil(row.length / 2)).map(renderSeat)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Summary sidebar */}
        <div className="w-full lg:w-96 shrink-0 lg:sticky lg:top-24 space-y-6">
          <Card className="overflow-hidden">
            {/* Trip Info Header */}
            <div className="bg-slate-900 p-6 text-white relative overflow-hidden">
              <div className="absolute right-0 top-0 opacity-10 blur-sm translate-x-1/4 -translate-y-1/4">
                <Bus className="h-32 w-32" />
              </div>
              <div className="relative z-10 flex justify-between items-center mb-6">
                <div className="text-left">
                  <p className="text-2xl font-bold">{trip.source.substring(0, 3).toUpperCase()}</p>
                  <p className="text-xs text-slate-400 mt-1">{trip.source}</p>
                </div>
                <div className="flex-1 px-4 flex items-center">
                  <div className="w-full border-t border-dashed border-slate-600 relative">
                    <Bus className="absolute left-1/2 origin-center -translate-x-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 bg-slate-900 px-0.5" />
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{trip.destination.substring(0, 3).toUpperCase()}</p>
                  <p className="text-xs text-slate-400 mt-1">{trip.destination}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm font-medium">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span>{new Date(trip.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-slate-400" />
                  <span>{trip.departureTime}</span>
                </div>
                <div className="flex items-center gap-2 col-span-2 mt-2 pt-4 border-t border-slate-800">
                  <div className="px-2 py-1 bg-white/10 rounded text-xs tracking-wider">{trip.bus.busType}</div>
                  <div className="px-2 py-1 bg-white/10 rounded text-xs tracking-wider">{trip.bus.seatType}</div>
                  <span className="text-slate-300 ml-2">Bus {trip.bus.busNumber}</span>
                </div>
              </div>
            </div>

            {/* Selection Info */}
            <div className="p-6">
              {/* Surge Pricing Alert */}
              {trip.surgePercent > 0 && (
                <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2 text-xs text-amber-800">
                  <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Demand Surge: +{trip.surgePercent}% fare increase</span>
                    <p className="mt-0.5 text-amber-700">Prices are adjusted automatically based on bus occupancy.</p>
                  </div>
                </div>
              )}

              {isBusFull ? (
                <div className="space-y-4">
                  <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-center">
                    <p className="text-red-800 font-bold text-base">Bus is fully booked</p>
                    <p className="text-red-600 text-xs mt-1">
                      {wlCount >= 3 
                        ? 'The waiting list is currently full.' 
                        : `Waiting List: ${wlCount} / 3 passengers in queue.`
                      }
                    </p>
                  </div>
                  {wlCount < 3 && (
                    <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg text-sm text-slate-600 font-medium">
                      <span>Your waiting list position</span>
                      <span className="bg-amber-100 text-amber-800 font-bold px-2.5 py-0.5 rounded-full">WL{wlCount + 1}</span>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-slate-500 font-medium">Seats Selected</span>
                    <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">{selectedList.length}</span>
                  </div>
                  
                  {selectedList.length > 0 ? (
                    <div className="flex flex-wrap gap-2 mb-6 min-h-[44px]">
                      {selectedList.map(s => (
                        <div key={s} className="w-10 h-10 rounded-lg bg-amber-50 text-amber-800 font-bold flex items-center justify-center border border-amber-200 shadow-sm ring-2 ring-amber-400/20">
                          {s}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mb-6 h-[44px] flex items-center justify-center border border-dashed border-slate-200 rounded-lg text-sm text-slate-400 bg-slate-50">
                      No seats selected yet
                    </div>
                  )}
                </>
              )}

              <div className="space-y-3 pt-6 border-t border-slate-100">
                <div className="flex justify-between text-slate-600 text-sm">
                  <span>Current Fare per seat</span>
                  <div className="flex items-center gap-1.5 font-semibold">
                    {trip.surgePercent > 0 && (
                      <span className="text-xs text-slate-400 line-through">₹{trip.originalFare}</span>
                    )}
                    <span className="text-slate-900">₹{trip.fare}</span>
                  </div>
                </div>
                {!isBusFull && (
                  <div className="flex justify-between font-bold text-lg text-slate-900 pt-2 border-t border-slate-100">
                    <span>Total Amount</span>
                    <span>₹{totalFare}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100">
              {error && (
                <div className="mb-4 flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-100">
                  <Info className="h-4 w-4 shrink-0" /> {error}
                </div>
              )}
              
              {isBusFull ? (
                wlCount >= 3 ? (
                  <button
                    type="button"
                    disabled
                    className="w-full h-14 rounded-xl flex items-center justify-center gap-2 text-white font-semibold bg-slate-300 cursor-not-allowed shadow-inner"
                  >
                    Waiting List Full
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleJoinWaitingList}
                    disabled={paying}
                    className="w-full h-14 rounded-xl flex items-center justify-center gap-2 text-white font-semibold transition-all disabled:opacity-50
                      bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 shadow-md hover:shadow-lg"
                  >
                    {paying ? (
                      <>
                        <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Joining...
                      </>
                    ) : (
                      <>
                        Join Waiting List (WL{wlCount + 1})
                        <div className="ml-2 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                          <ChevronLeft className="h-5 w-5 rotate-180" />
                        </div>
                      </>
                    )}
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={handlePay}
                  disabled={paying || selected.size === 0}
                  className="w-full h-14 rounded-xl flex items-center justify-center gap-2 text-white font-semibold transition-all disabled:opacity-50
                    bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 shadow-md hover:shadow-lg disabled:cursor-not-allowed"
                >
                  {paying ? (
                    <>
                      <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      Checkout Securely
                      <div className="ml-2 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                        <ChevronLeft className="h-5 w-5 rotate-180" />
                      </div>
                    </>
                  )}
                </button>
              )}
              
              <p className="text-center text-xs text-slate-400 mt-4 flex justify-center items-center gap-1.5">
                <ShieldCheck className="h-3 w-3" /> Secure connection
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )

  // Helper function to render a seat button
  function renderSeat(seat) {
    const isBooked = bookedSeats.has(seat)
    const isSelected = selected.has(seat)
    const lockOwner = lockedSeats.get(seat)
    const isLockedByOthers = lockOwner && lockOwner !== socketId
    const isLockedByMe = lockOwner && lockOwner === socketId

    let btnClasses = ''
    let headrestClasses = ''

    if (isBooked) {
      btnClasses = 'seat-booked'
      headrestClasses = 'bg-slate-200'
    } else if (isLockedByOthers) {
      btnClasses = 'seat-locked animate-pulse'
      headrestClasses = 'bg-amber-300'
    } else if (isSelected || isLockedByMe) {
      btnClasses = 'seat-selected shadow-lg'
      headrestClasses = 'bg-indigo-500'
    } else {
      btnClasses = 'seat-available'
      headrestClasses = 'bg-slate-300 group-hover:bg-indigo-300'
    }

    return (
      <button
        key={seat}
        type="button"
        disabled={isBooked || isLockedByOthers}
        onClick={() => toggleSeat(seat)}
        className={`relative group w-11 h-12 flex flex-col items-center justify-end pb-1 rounded-t-lg rounded-b shadow transition-all duration-200 ${btnClasses}`}
      >
        {/* Visual headrest */}
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-8 h-3 rounded-t-md -mt-1 ${headrestClasses}`}></div>
        <span className="text-[13px] font-bold z-10">{seat}</span>
        {isBooked && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-[14px] text-slate-400">✕</span>
          </div>
        )}
      </button>
    )
  }
}
