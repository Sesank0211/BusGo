import { Router } from 'express'
import { Booking } from '../models/Booking.js'
import { Passenger } from '../models/Passenger.js'
import { authRequired, passengerOnly } from '../middleware/auth.js'
import { buildTripPayload } from '../utils/trips.js'

const router = Router()

function toClientBooking(doc) {
  return {
    id: doc.publicId,
    tripId: doc.tripId,
    seatNumber: doc.seatNumber,
    passengerPin: doc.passengerPin,
    username: doc.username,
    amount: doc.amount,
    paymentId: doc.paymentId,
    bookedAt: doc.bookedAt?.toISOString?.() || doc.bookedAt,
    source: doc.source,
    destination: doc.destination,
    date: doc.date,
    departureTime: doc.departureTime,
    busNumber: doc.busNumber,
    busType: doc.busType,
  }
}

function normalizeSeatList(body) {
  const { seatNumber, seatNumbers } = body
  let seats = []
  if (Array.isArray(seatNumbers) && seatNumbers.length > 0) {
    seats = seatNumbers.map((s) => parseInt(String(s), 10)).filter((n) => !Number.isNaN(n))
  } else if (seatNumber != null && seatNumber !== '') {
    const s = parseInt(String(seatNumber), 10)
    if (!Number.isNaN(s)) seats = [s]
  }
  const unique = [...new Set(seats)]
  unique.sort((a, b) => a - b)
  if (unique.length !== seats.length) {
    return { error: 'Duplicate seats in request.' }
  }
  return { seats: unique }
}

import { WaitingList } from '../models/WaitingList.js'
import { broadcastSeatBooked } from '../socket.js'

router.post('/', authRequired, passengerOnly, async (req, res) => {
  try {
    const { tripId, joinWaitingList } = req.body
    
    if (joinWaitingList) {
      const trip = await buildTripPayload(tripId)
      if (!trip) {
        return res.status(404).json({ ok: false, error: 'Trip not found.' })
      }

      // Reject waiting list join for past dates
      const tripDateWl = new Date(trip.date)
      tripDateWl.setHours(0, 0, 0, 0)
      const todayWl = new Date()
      todayWl.setHours(0, 0, 0, 0)
      if (tripDateWl < todayWl) {
        return res.status(400).json({ ok: false, error: 'Cannot join waiting list for past dates.' })
      }
      const bookedCount = trip.bookedSeats.length
      if (bookedCount < trip.bus.totalSeats) {
        return res.status(400).json({ ok: false, error: 'Seats are still available. Please select a seat.' })
      }
      
      // Check if already on waiting list or booked
      const existingWl = await WaitingList.findOne({ tripId, username: req.user.username })
      if (existingWl) {
        return res.status(400).json({ ok: false, error: 'You are already on the waiting list for this trip.' })
      }
      const existingBooking = await Booking.findOne({ tripId, username: req.user.username })
      if (existingBooking) {
        return res.status(400).json({ ok: false, error: 'You already have a confirmed booking for this trip.' })
      }
      
      const wlCount = await WaitingList.countDocuments({ tripId })
      if (wlCount >= 3) {
        return res.status(400).json({ ok: false, error: 'Waiting list is full. Maximum 3 positions.' })
      }
      
      const passenger = await Passenger.findOne({ username: req.user.username })
      if (!passenger) {
        return res.status(403).json({ ok: false, error: 'Passenger not found.' })
      }
      
      const publicId = `WL-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`
      const position = wlCount + 1
      
      const wlDoc = await WaitingList.create({
        publicId,
        tripId,
        passengerPin: passenger.pin,
        username: req.user.username,
        amount: trip.fare,
        paymentId: `PAY-WL-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        position,
        source: trip.source,
        destination: trip.destination,
        date: trip.date,
        departureTime: trip.departureTime,
        busNumber: trip.bus.busNumber,
        busType: trip.bus.busType,
      })
      
      return res.json({
        ok: true,
        isWaitingList: true,
        booking: {
          id: wlDoc.publicId,
          tripId: wlDoc.tripId,
          seatNumber: `WL${wlDoc.position}`,
          passengerPin: wlDoc.passengerPin,
          username: wlDoc.username,
          amount: wlDoc.amount,
          paymentId: wlDoc.paymentId,
          bookedAt: wlDoc.createdAt?.toISOString?.() || wlDoc.createdAt,
          source: wlDoc.source,
          destination: wlDoc.destination,
          date: wlDoc.date,
          departureTime: wlDoc.departureTime,
          busNumber: wlDoc.busNumber,
          busType: wlDoc.busType,
          status: 'Waiting',
          position: wlDoc.position
        }
      })
    }

    const normalized = normalizeSeatList(req.body)
    if (normalized.error) {
      return res.status(400).json({ ok: false, error: normalized.error })
    }
    const { seats } = normalized
    if (!tripId || seats.length === 0) {
      return res.status(400).json({ ok: false, error: 'tripId and at least one seat required.' })
    }
    if (seats.length > 10) {
      return res.status(400).json({ ok: false, error: 'You can book at most 10 seats in one checkout.' })
    }

    const trip = await buildTripPayload(tripId)
    if (!trip) {
      return res.status(404).json({ ok: false, error: 'Trip not found.' })
    }

    // Reject bookings for past dates
    const tripDate = new Date(trip.date)
    tripDate.setHours(0, 0, 0, 0)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (tripDate < today) {
      return res.status(400).json({ ok: false, error: 'Cannot book tickets for past dates.' })
    }
    if (seats.some((seat) => seat < 1 || seat > trip.bus.totalSeats)) {
      return res.status(400).json({
        ok: false,
        error: `Seat numbers must be between 1 and ${trip.bus.totalSeats}.`,
      })
    }
    
    // Fail fast if requested seats are already taken
    const existingConflicts = await Booking.find({ tripId, seatNumber: { $in: seats } }).lean()
    if (existingConflicts.length > 0) {
      return res.status(409).json({ ok: false, error: 'One or more selected seats are no longer available.' })
    }
    
    // Check totality of seats against bus capacity
    const currentTotalBooked = await Booking.countDocuments({
      tripId,
      seatNumber: { $gte: 1, $lte: trip.bus.totalSeats },
    })
    if (currentTotalBooked + seats.length > trip.bus.totalSeats) {
      return res.status(409).json({ ok: false, error: 'Not enough free seats on this bus.' })
    }
    
    const passenger = await Passenger.findOne({ username: req.user.username })
    if (!passenger) {
      return res.status(403).json({ ok: false, error: 'Passenger not found.' })
    }
    
    const docsToInsert = []
    const sharedPaymentId = `PAY-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    
    for (const seat of seats) {
      const publicId = `BK-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`
      docsToInsert.push({
        publicId,
        tripId,
        seatNumber: seat,
        passengerPin: passenger.pin,
        username: req.user.username,
        amount: trip.fare,
        paymentId: sharedPaymentId,
        source: trip.source,
        destination: trip.destination,
        date: trip.date,
        departureTime: trip.departureTime,
        busNumber: trip.bus.busNumber,
        busType: trip.bus.busType,
      })
    }
    
    // Atomic-like insertMany. If index constraint fails, whole array fails.
    const insertedDocs = await Booking.insertMany(docsToInsert)
    const mapped = insertedDocs.map(toClientBooking)

    // Broadcast seatBooked socket event
    broadcastSeatBooked(tripId, seats)

    return res.json({
      ok: true,
      booking: mapped[0],
      bookings: mapped,
    })
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({ ok: false, error: 'One or more selected seats are no longer available.' })
    }
    console.error(e)
    return res.status(500).json({ ok: false, error: 'Booking failed.' })
  }
})

router.get('/me', authRequired, passengerOnly, async (req, res) => {
  try {
    const [confirmedRows, waitingRows] = await Promise.all([
      Booking.find({ username: req.user.username }).sort({ bookedAt: -1 }).lean(),
      WaitingList.find({ username: req.user.username }).sort({ createdAt: -1 }).lean(),
    ])
    
    const mappedConfirmed = confirmedRows.map(toClientBooking)
    const mappedWaiting = waitingRows.map(wl => ({
      id: wl.publicId,
      tripId: wl.tripId,
      seatNumber: `WL${wl.position}`,
      passengerPin: wl.passengerPin,
      username: wl.username,
      amount: wl.amount,
      paymentId: wl.paymentId,
      bookedAt: wl.createdAt?.toISOString?.() || wl.createdAt,
      source: wl.source,
      destination: wl.destination,
      date: wl.date,
      departureTime: wl.departureTime,
      busNumber: wl.busNumber,
      busType: wl.busType,
      status: 'Waiting',
      position: wl.position
    }))
    
    const merged = [...mappedConfirmed, ...mappedWaiting].sort((a, b) => {
      const dateA = new Date(a.bookedAt)
      const dateB = new Date(b.bookedAt)
      return dateB - dateA
    })
    
    res.json(merged)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to load bookings.' })
  }
})

router.get('/:publicId', authRequired, async (req, res) => {
  try {
    let doc = await Booking.findOne({ publicId: req.params.publicId }).lean()
    let isWaiting = false
    if (!doc) {
      doc = await WaitingList.findOne({ publicId: req.params.publicId }).lean()
      if (doc) isWaiting = true
    }
    if (!doc) {
      return res.status(404).json({ error: 'Ticket not found.' })
    }
    if (req.user.role === 'admin' || doc.username === req.user.username) {
      if (isWaiting) {
        return res.json({
          id: doc.publicId,
          tripId: doc.tripId,
          seatNumber: `WL${doc.position}`,
          passengerPin: doc.passengerPin,
          username: doc.username,
          amount: doc.amount,
          paymentId: doc.paymentId,
          bookedAt: doc.createdAt?.toISOString?.() || doc.createdAt,
          source: doc.source,
          destination: doc.destination,
          date: doc.date,
          departureTime: doc.departureTime,
          busNumber: doc.busNumber,
          busType: doc.busType,
          status: 'Waiting',
          position: doc.position
        })
      }
      return res.json(toClientBooking(doc))
    }
    return res.status(403).json({ error: 'Not allowed to view this ticket.' })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to load ticket.' })
  }
})

export default router
