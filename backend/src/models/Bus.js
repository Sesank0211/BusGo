import mongoose from 'mongoose'

const busSchema = new mongoose.Schema(
  {
    busNumber: { type: String, required: true, unique: true },
    totalSeats: { type: Number, required: true },
    busType: { type: String, enum: ['AC', 'Normal'], required: true },
    seatType: { type: String, enum: ['Sleeper', 'Seater'], default: 'Seater' },
    rating: { type: Number, default: 4.0 },
    driver: String,
    cleaner: String,
    conductor: String,
    engineDetails: String,
    dailyRoute: String,
    technicalIssues: String,
  },
  { timestamps: true }
)

export const Bus = mongoose.model('Bus', busSchema)
