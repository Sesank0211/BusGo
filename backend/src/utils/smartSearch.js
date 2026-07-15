export function parseSmartSearch(queryText) {
  const filters = {}
  if (!queryText) return filters

  const text = queryText.toLowerCase()

  // 1. AC / Non-AC
  if (text.includes('non-ac') || text.includes('non ac') || text.includes('normal')) {
    filters.busType = 'Normal'
  } else if (text.includes('ac')) {
    filters.busType = 'AC'
  }

  // 2. Sleeper / Seater
  if (text.includes('sleeper')) {
    filters.seatType = 'Sleeper'
  } else if (text.includes('seater')) {
    filters.seatType = 'Seater'
  }

  // 3. Maximum Price
  // Matches "under 1000", "below ₹1200", "< 800", etc.
  const priceMatch = text.match(/(?:under|below|less\s*than|<)\s*(?:₹|rs\.?)?\s*(\d+)/i)
  if (priceMatch) {
    filters.maxPrice = parseInt(priceMatch[1], 10)
  }

  // 4. Departure Time
  // Matches "after 10 PM", "before 6:30 AM", "after 22:00", etc.
  const timeMatch = text.match(/(after|before)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i)
  if (timeMatch) {
    const relation = timeMatch[1].toLowerCase() // "after" or "before"
    let hour = parseInt(timeMatch[2], 10)
    const minute = timeMatch[3] ? parseInt(timeMatch[3], 10) : 0
    const ampm = timeMatch[4] ? timeMatch[4].toLowerCase() : null

    if (ampm === 'pm' && hour < 12) hour += 12
    if (ampm === 'am' && hour === 12) hour = 0

    const timeInMinutes = hour * 60 + minute
    filters.timeFilter = { relation, timeInMinutes }
  }

  // 5. Rating
  // Matches "rating above 4", "above 4.2 star", "4+ rating", "> 4.5"
  const ratingMatch = text.match(/(?:rating\s*(?:above|greater\s*than|>)\s*(\d+(?:\.\d+)?))|(\d+(?:\.\d+)?)\s*(?:\+|star)/i)
  if (ratingMatch) {
    const rVal = ratingMatch[1] || ratingMatch[2]
    filters.minRating = parseFloat(rVal)
  }

  return filters
}

export function filterTripsWithSmartQuery(trips, queryText) {
  if (!queryText) return trips
  const filters = parseSmartSearch(queryText)
  
  return trips.filter((trip) => {
    // 1. Bus Type (AC/Normal)
    if (filters.busType && trip.bus.busType !== filters.busType) {
      return false
    }

    // 2. Seat Type (Sleeper/Seater)
    if (filters.seatType && trip.bus.seatType !== filters.seatType) {
      return false
    }

    // 3. Max Price
    if (filters.maxPrice && trip.fare > filters.maxPrice) {
      return false
    }

    // 4. Min Rating
    if (filters.minRating && trip.bus.rating < filters.minRating) {
      return false
    }

    // 5. Time filter
    if (filters.timeFilter) {
      const [hStr, mStr] = trip.departureTime.split(':')
      const tripTimeInMinutes = parseInt(hStr, 10) * 60 + parseInt(mStr, 10)
      const { relation, timeInMinutes } = filters.timeFilter

      if (relation === 'after' && tripTimeInMinutes < timeInMinutes) {
        return false
      }
      if (relation === 'before' && tripTimeInMinutes > timeInMinutes) {
        return false
      }
    }

    return true
  })
}
