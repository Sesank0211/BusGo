import mongoose from 'mongoose'

const waitingListSchema = new mongoose.Schema(
  {
    publicId: { type: String, required: true, unique: true },
    tripId: { type: String, required: true, index: true },
    passengerPin: { type: String, required: true },
    username: { type: String, required: true },
    amount: { type: Number, required: true },
    paymentId: { type: String, required: true },
    position: { type: Number, required: true }, // 1, 2, or 3
    source: String,
    destination: String,
    date: String,
    departureTime: String,
    busNumber: String,
    busType: String,
  },
  { timestamps: true }
)

// Ensure uniqueness of tripId and position
waitingListSchema.index({ tripId: 1, position: 1 }, { unique: true })
// Ensure uniqueness of passenger per trip on waiting list
waitingListSchema.index({ tripId: 1, username: 1 }, { unique: true })

export const WaitingList = mongoose.model('WaitingList', waitingListSchema)
