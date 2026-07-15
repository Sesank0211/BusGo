import { Router } from 'express'
import { Schedule } from '../models/Schedule.js'
import { searchTrips, buildTripPayload } from '../utils/trips.js'

const router = Router()

router.get('/cities', async (req, res) => {
  try {
    const [sources, dests] = await Promise.all([
      Schedule.distinct('source'),
      Schedule.distinct('destination'),
    ])
    const merged = [...new Set([...sources, ...dests])].sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: 'base' })
    )
    res.json(merged)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to load cities.' })
  }
})

import { filterTripsWithSmartQuery } from '../utils/smartSearch.js'

router.get('/', async (req, res) => {
  try {
    const { source, destination, date, busType, q } = req.query

    // Reject search for past dates
    if (date) {
      const searchDate = new Date(date)
      searchDate.setHours(0, 0, 0, 0)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      if (searchDate < today) {
        return res.json([])
      }
    }

    let trips = await searchTrips({
      source: source || '',
      destination: destination || '',
      date: date || '',
      busType: busType || '',
    })
    if (q) {
      trips = filterTripsWithSmartQuery(trips, q)
    }
    res.json(trips)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Search failed.' })
  }
})

router.get('/detail', async (req, res) => {
  try {
    const tripId = req.query.tripId
    if (!tripId) {
      return res.status(400).json({ error: 'tripId required.' })
    }
    const trip = await buildTripPayload(tripId)
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found.' })
    }
    res.json(trip)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to load trip.' })
  }
})

export default router
