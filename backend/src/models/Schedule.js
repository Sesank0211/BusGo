import mongoose from 'mongoose'

const scheduleSchema = new mongoose.Schema(
  {
    scheduleId: { type: String, required: true, unique: true },
    busNumber: { type: String, required: true },
    source: { type: String, required: true },
    destination: { type: String, required: true },
    departureTime: { type: String, required: true },
    arrivalTime: { type: String, required: true },
    fare: { type: Number, required: true },
  },
  { timestamps: true }
)

export const Schedule = mongoose.model('Schedule', scheduleSchema)
