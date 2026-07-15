import mongoose from 'mongoose'

const bookingSchema = new mongoose.Schema(
  {
    publicId: { type: String, required: true, unique: true },
    tripId: { type: String, required: true, index: true },
    seatNumber: { type: Number, required: true },
    passengerPin: { type: String, required: true },
    username: { type: String, required: true },
    amount: { type: Number, required: true },
    paymentId: { type: String, required: true },
    bookedAt: { type: Date, default: Date.now },
    source: String,
    destination: String,
    date: String,
    departureTime: String,
    busNumber: String,
    busType: String,
  },
  { timestamps: true }
)

bookingSchema.index({ tripId: 1, seatNumber: 1 }, { unique: true })

export const Booking = mongoose.model('Booking', bookingSchema)
