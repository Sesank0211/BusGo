import { Router } from 'express'
import { Booking } from '../models/Booking.js'
import { Bus } from '../models/Bus.js'
import { Passenger } from '../models/Passenger.js'
import { Schedule } from '../models/Schedule.js'
import { authRequired, adminOnly } from '../middleware/auth.js'
import { buildTripPayload } from '../utils/trips.js'

const router = Router()

router.use(authRequired, adminOnly)

router.get('/passengers', async (req, res) => {
  try {
    const rows = await Passenger.find()
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .lean()
    const out = rows.map((p) => ({
      pin: p.pin,
      firstName: p.firstName,
      lastName: p.lastName,
      phone: p.phone,
      address: p.address,
      postalCode: p.postalCode,
      city: p.city,
      country: p.country,
      username: p.username,
      createdAt: p.createdAt,
    }))
    res.json(out)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to load passengers.' })
  }
})

router.get('/buses-list', async (req, res) => {
  try {
    const buses = await Bus.find()
      .select('busNumber busType totalSeats dailyRoute')
      .sort({ busNumber: 1 })
      .lean()
    res.json(buses)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to load buses.' })
  }
})

router.get('/schedules', async (req, res) => {
  try {
    const rows = await Schedule.find().sort({ source: 1, destination: 1 }).lean()
    res.json(rows)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to load schedules.' })
  }
})

router.post('/schedules', async (req, res) => {
  try {
    const { busNumber, source, destination, departureTime, arrivalTime, fare } = req.body
    const fareNum = Number(fare)
    if (!busNumber || !source || !destination || !departureTime || !arrivalTime) {
      return res.status(400).json({ ok: false, error: 'All fields are required.' })
    }
    if (String(source).trim().toLowerCase() === String(destination).trim().toLowerCase()) {
      return res.status(400).json({ ok: false, error: 'Source and destination must differ.' })
    }
    if (Number.isNaN(fareNum) || fareNum < 0) {
      return res.status(400).json({ ok: false, error: 'Valid fare is required.' })
    }
    const bus = await Bus.findOne({ busNumber: String(busNumber).trim() })
    if (!bus) {
      return res.status(400).json({ ok: false, error: 'Bus number not found. Add the bus first or pick an existing bus.' })
    }
    let scheduleId = `sch-${Date.now()}`
    let tries = 0
    while (tries < 5 && (await Schedule.findOne({ scheduleId }))) {
      scheduleId = `sch-${Date.now()}-${tries}`
      tries += 1
    }
    const doc = await Schedule.create({
      scheduleId,
      busNumber: bus.busNumber,
      source: String(source).trim(),
      destination: String(destination).trim(),
      departureTime: String(departureTime).trim(),
      arrivalTime: String(arrivalTime).trim(),
      fare: fareNum,
    })
    res.status(201).json({ ok: true, schedule: doc.toObject() })
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({ ok: false, error: 'Duplicate schedule id. Try again.' })
    }
    console.error(e)
    res.status(500).json({ ok: false, error: 'Could not create route.' })
  }
})

router.get('/buses-report', async (req, res) => {
  try {
    const buses = await Bus.find().lean()
    const bookings = await Booking.find().lean()
    const data = buses.map((bus) => {
      const forBus = bookings.filter((b) => b.busNumber === bus.busNumber)
      return {
        ...bus,
        bookingsCount: forBus.length,
        recentBookings: forBus.slice(-15).map((b) => ({
          id: b.publicId,
          seatNumber: b.seatNumber,
          date: b.date,
          username: b.username,
        })),
      }
    })
    res.json(data)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to build bus report.' })
  }
})

router.get('/seat-report', async (req, res) => {
  try {
    const tripIds = await Booking.distinct('tripId')
    const rows = []
    for (const tripId of tripIds) {
      const trip = await buildTripPayload(tripId)
      if (!trip) continue
      const bookedSet = new Set(trip.bookedSeats)
      const total = trip.bus.totalSeats
      for (let s = 1; s <= total; s++) {
        rows.push({
          tripId,
          busNumber: trip.bus.busNumber,
          seatNumber: s,
          status: bookedSet.has(s) ? 'occupied' : 'unoccupied',
          date: trip.date,
          route: `${trip.source} -> ${trip.destination}`,
        })
      }
    }
    res.json(rows)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to build seat report.' })
  }
})

router.get('/trip-ids', async (req, res) => {
  try {
    const ids = await Booking.distinct('tripId')
    res.json(ids)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to list trips.' })
  }
})

import { promoteWaitingList } from '../utils/waitingList.js'

router.post('/release-seat', async (req, res) => {
  try {
    const { tripId, seatNumber } = req.body
    const seat = parseInt(String(seatNumber), 10)
    if (!tripId || Number.isNaN(seat)) {
      return res.status(400).json({ ok: false, error: 'tripId and seatNumber required.' })
    }
    const result = await Booking.deleteOne({ tripId, seatNumber: seat })
    if (result.deletedCount === 0) {
      return res.status(404).json({ ok: false, error: 'Seat not booked.' })
    }
    
    // Automatically promote WL1 to confirmed booking if there's someone in the queue
    await promoteWaitingList(tripId, seat)

    res.json({ ok: true })
  } catch (e) {
    console.error(e)
    res.status(500).json({ ok: false, error: 'Release failed.' })
  }
})

router.post('/buses', async (req, res) => {
  try {
    const {
      busNumber,
      totalSeats,
      busType,
      driver,
      cleaner,
      conductor,
      engineDetails,
      dailyRoute,
      technicalIssues,
    } = req.body

    if (!busNumber || !totalSeats || !busType) {
      return res.status(400).json({ ok: false, error: 'Bus number, total seats, and type are required.' })
    }

    const existing = await Bus.findOne({ busNumber: String(busNumber).trim() })
    if (existing) {
      return res.status(409).json({ ok: false, error: 'Bus number already exists.' })
    }

    const bus = await Bus.create({
      busNumber: String(busNumber).trim(),
      totalSeats: Number(totalSeats),
      busType,
      driver: driver || '',
      cleaner: cleaner || '',
      conductor: conductor || '',
      engineDetails: engineDetails || '',
      dailyRoute: dailyRoute || '',
      technicalIssues: technicalIssues || '',
    })

    res.status(201).json({ ok: true, bus })
  } catch (e) {
    console.error(e)
    res.status(500).json({ ok: false, error: 'Failed to create bus.' })
  }
})

export default router
