import { WaitingList } from '../models/WaitingList.js'
import { Booking } from '../models/Booking.js'
import { broadcastSeatBooked, broadcastSeatUnlocked } from '../socket.js'

export async function promoteWaitingList(tripId, seatNumber) {
  try {
    // Find passenger at position 1 (WL1)
    const wl1 = await WaitingList.findOne({ tripId, position: 1 })
    if (!wl1) {
      // No one on waiting list, the seat becomes available (broadcast unlocked)
      broadcastSeatUnlocked(tripId, seatNumber)
      return null
    }

    // Promote WL1 to a confirmed booking
    const publicId = `BK-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`
    const bookingDoc = await Booking.create({
      publicId,
      tripId: wl1.tripId,
      seatNumber,
      passengerPin: wl1.passengerPin,
      username: wl1.username,
      amount: wl1.amount,
      paymentId: wl1.paymentId,
      source: wl1.source,
      destination: wl1.destination,
      date: wl1.date,
      departureTime: wl1.departureTime,
      busNumber: wl1.busNumber,
      busType: wl1.busType,
    })

    // Delete WL1 from waiting list
    await WaitingList.deleteOne({ _id: wl1._id })

    // Shift other waiting list positions (WL2 -> WL1, WL3 -> WL2)
    const remaining = await WaitingList.find({ tripId }).sort({ position: 1 })
    for (let i = 0; i < remaining.length; i++) {
      remaining[i].position = i + 1
      await remaining[i].save()
    }

    // Broadcast that this seat is now booked
    broadcastSeatBooked(tripId, [seatNumber])

    console.log(`Successfully promoted waiting list passenger ${wl1.username} to seat ${seatNumber} for trip ${tripId}`)
    return bookingDoc
  } catch (err) {
    console.error('Failed to promote waiting list passenger:', err)
    // If promotion fails, make sure seat is unlocked
    broadcastSeatUnlocked(tripId, seatNumber)
    return null
  }
}
