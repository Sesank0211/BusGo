import { Booking } from '../models/Booking.js'
import { Bus } from '../models/Bus.js'
import { Schedule } from '../models/Schedule.js'
import { WaitingList } from '../models/WaitingList.js'

export function buildTripId(scheduleId, dateStr) {
  return `${scheduleId}__${dateStr}`
}

export function parseTripId(tripId) {
  const idx = tripId.indexOf('__')
  if (idx === -1) return null
  return { scheduleId: tripId.slice(0, idx), date: tripId.slice(idx + 2) }
}

async function busMap() {
  const buses = await Bus.find().lean()
  const m = new Map()
  for (const b of buses) m.set(b.busNumber, b)
  return m
}

export async function getBookedSeatNumbers(tripId, maxSeatNumber = null) {
  const query = { tripId }
  if (Number.isInteger(maxSeatNumber) && maxSeatNumber > 0) {
    query.seatNumber = { $gte: 1, $lte: maxSeatNumber }
  }
  const rows = await Booking.find(query).select('seatNumber').lean()
  return rows.map((r) => r.seatNumber)
}

export function calculateDynamicFare(baseFare, totalSeats, bookedCount) {
  const occupancy = bookedCount / totalSeats
  let fare = baseFare
  let surgePercent = 0
  if (occupancy >= 0.5 && occupancy <= 0.8) {
    fare = Math.round(baseFare * 1.1)
    surgePercent = 10
  } else if (occupancy > 0.8) {
    fare = Math.round(baseFare * 1.25)
    surgePercent = 25
  }
  return { fare, surgePercent }
}

export async function buildTripPayload(tripId) {
  const parsed = parseTripId(tripId)
  if (!parsed) return null
  const row = await Schedule.findOne({ scheduleId: parsed.scheduleId }).lean()
  if (!row) return null
  const bmap = await busMap()
  const bus = bmap.get(row.busNumber)
  if (!bus) return null
  const bookedSeats = await getBookedSeatNumbers(tripId, bus.totalSeats)
  const waitingListCount = await WaitingList.countDocuments({ tripId })
  const { fare, surgePercent } = calculateDynamicFare(row.fare, bus.totalSeats, bookedSeats.length)
  
  return {
    tripId,
    scheduleId: row.scheduleId,
    date: parsed.date,
    source: row.source,
    destination: row.destination,
    departureTime: row.departureTime,
    arrivalTime: row.arrivalTime,
    fare,
    originalFare: row.fare,
    surgePercent,
    bus: {
      busNumber: bus.busNumber,
      totalSeats: bus.totalSeats,
      busType: bus.busType,
      seatType: bus.seatType || 'Seater',
      rating: bus.rating || 4.0,
      driver: bus.driver,
      cleaner: bus.cleaner,
      conductor: bus.conductor,
      engineDetails: bus.engineDetails,
      dailyRoute: bus.dailyRoute,
      technicalIssues: bus.technicalIssues,
    },
    bookedSeats,
    waitingListCount,
  }
}

export async function searchTrips({ source, destination, date, busType }) {
  if (!date) return []
  const bmap = await busMap()
  const query = {}
  if (source) query.source = source
  if (destination) query.destination = destination
  const rows = await Schedule.find(query).lean()
  const out = []
  for (const row of rows) {
    const bus = bmap.get(row.busNumber)
    if (!bus) continue
    if (busType && bus.busType !== busType) continue
    const tid = buildTripId(row.scheduleId, date)
    const bookedSeats = await getBookedSeatNumbers(tid, bus.totalSeats)
    const waitingListCount = await WaitingList.countDocuments({ tripId: tid })
    const { fare, surgePercent } = calculateDynamicFare(row.fare, bus.totalSeats, bookedSeats.length)
    
    out.push({
      tripId: tid,
      scheduleId: row.scheduleId,
      date,
      source: row.source,
      destination: row.destination,
      departureTime: row.departureTime,
      arrivalTime: row.arrivalTime,
      fare,
      originalFare: row.fare,
      surgePercent,
      bus: {
        busNumber: bus.busNumber,
        totalSeats: bus.totalSeats,
        busType: bus.busType,
        seatType: bus.seatType || 'Seater',
        rating: bus.rating || 4.0,
        driver: bus.driver,
        cleaner: bus.cleaner,
        conductor: bus.conductor,
        engineDetails: bus.engineDetails,
        dailyRoute: bus.dailyRoute,
        technicalIssues: bus.technicalIssues,
      },
      bookedSeats,
      waitingListCount,
      availableCount: bus.totalSeats - bookedSeats.length,
    })
  }
  return out
}
