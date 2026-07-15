import { Server } from 'socket.io'
import { Booking } from './models/Booking.js'

let io = null
// In-memory locks: Map of `${tripId}::${seatNumber}` -> socketId
const seatLocks = new Map()

function parseLockKey(key) {
  const idx = key.lastIndexOf('::')
  if (idx === -1) return null
  const seatNumber = parseInt(key.slice(idx + 2), 10)
  if (Number.isNaN(seatNumber)) return null
  return { tripId: key.slice(0, idx), seatNumber }
}

function makeLockKey(tripId, seatNumber) {
  return `${tripId}::${Number(seatNumber)}`
}

function isSocketConnected(socketId) {
  return Boolean(io?.sockets?.sockets?.get(socketId)?.connected)
}

function releaseLock(lockKey) {
  const parsed = parseLockKey(lockKey)
  if (!parsed) return
  seatLocks.delete(lockKey)
  io?.to(parsed.tripId).emit('seatUnlocked', {
    tripId: parsed.tripId,
    seatNumber: parsed.seatNumber,
  })
}

function pruneStaleLocks(tripId = null) {
  for (const [key, ownerId] of seatLocks.entries()) {
    const parsed = parseLockKey(key)
    if (!parsed) {
      seatLocks.delete(key)
      continue
    }
    if (tripId && parsed.tripId !== tripId) continue
    if (!isSocketConnected(ownerId)) {
      seatLocks.delete(key)
    }
  }
}

function releaseTripLocksForSocket(socket, tripId) {
  for (const [key, ownerId] of seatLocks.entries()) {
    if (ownerId !== socket.id) continue
    const parsed = parseLockKey(key)
    if (!parsed || parsed.tripId !== tripId) continue
    releaseLock(key)
  }
}

export function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  })

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id)

    // Join room for a specific trip
    socket.on('joinTrip', async ({ tripId }) => {
      if (!tripId) return
      socket.join(tripId)
      console.log(`Socket ${socket.id} joined trip room: ${tripId}`)

      pruneStaleLocks(tripId)

      // Send the current locked and booked seats for this trip to the client
      const tripLocks = []
      for (const [key, ownerId] of seatLocks.entries()) {
        const parsed = parseLockKey(key)
        if (!parsed || parsed.tripId !== tripId) continue
        tripLocks.push({
          seatNumber: parsed.seatNumber,
          ownerId,
          isOwnLock: ownerId === socket.id,
        })
      }
      
      const bookedSeats = await Booking.find({ tripId }).select('seatNumber').lean()
      const bookedSeatNumbers = bookedSeats.map(b => b.seatNumber)
      
      socket.emit('currentSeatStates', {
        locked: tripLocks,
        booked: bookedSeatNumbers
      })
    })

    socket.on('leaveTrip', ({ tripId }) => {
      if (!tripId) return
      releaseTripLocksForSocket(socket, tripId)
      socket.leave(tripId)
      console.log(`Socket ${socket.id} left trip room: ${tripId}`)
    })

    // Lock a seat
    socket.on('lockSeat', ({ tripId, seatNumber }) => {
      if (!tripId || seatNumber == null || seatNumber === '') return
      const normalizedSeat = Number(seatNumber)
      if (!Number.isInteger(normalizedSeat) || normalizedSeat < 1) return

      pruneStaleLocks(tripId)

      const lockKey = makeLockKey(tripId, normalizedSeat)
      const existingOwner = seatLocks.get(lockKey)

      if (existingOwner) {
        if (existingOwner === socket.id) {
          socket.emit('seatLocked', { tripId, seatNumber: normalizedSeat, ownerId: socket.id })
          return
        }
        if (isSocketConnected(existingOwner)) {
          socket.emit('lockError', { seatNumber: normalizedSeat, message: 'Seat already locked' })
          return
        }
        seatLocks.delete(lockKey)
      }

      seatLocks.set(lockKey, socket.id)
      
      // Broadcast seatLocked event to all clients in the trip room
      io.to(tripId).emit('seatLocked', { tripId, seatNumber: normalizedSeat, ownerId: socket.id })
    })

    // Unlock a seat
    socket.on('unlockSeat', ({ tripId, seatNumber }) => {
      if (!tripId || seatNumber == null || seatNumber === '') return
      const normalizedSeat = Number(seatNumber)
      if (!Number.isInteger(normalizedSeat) || normalizedSeat < 1) return

      const lockKey = makeLockKey(tripId, normalizedSeat)
      if (seatLocks.get(lockKey) === socket.id) {
        releaseLock(lockKey)
      }
    })

    // Clean up locks on disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id)
      for (const [key, ownerId] of seatLocks.entries()) {
        if (ownerId === socket.id) {
          releaseLock(key)
        }
      }
    })
  })

  return io
}

export function getIO() {
  return io
}

export function broadcastSeatLocked(tripId, seatNumber, ownerId) {
  if (io) {
    io.to(tripId).emit('seatLocked', { tripId, seatNumber, ownerId })
  }
}

export function broadcastSeatUnlocked(tripId, seatNumber) {
  if (io) {
    io.to(tripId).emit('seatUnlocked', { tripId, seatNumber })
  }
}

export function broadcastSeatBooked(tripId, seatNumbers) {
  if (io) {
    // Release locks for booked seats
    for (const seatNumber of seatNumbers) {
      seatLocks.delete(makeLockKey(tripId, seatNumber))
    }
    io.to(tripId).emit('seatBooked', { tripId, seatNumbers })
  }
}
