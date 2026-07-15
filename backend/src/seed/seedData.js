import { Bus } from '../models/Bus.js'
import { Schedule } from '../models/Schedule.js'

const BUSES = [
  {
    busNumber: 'AP-09-AB-4521',
    totalSeats: 36,
    busType: 'AC',
    seatType: 'Sleeper',
    rating: 4.2,
    driver: 'R. Kumar',
    cleaner: 'S. Reddy',
    conductor: 'M. Rao',
    engineDetails: 'Ashok Leyland 6-cylinder, 180 HP',
    dailyRoute: 'Hyderabad - Vijayawada - Visakhapatnam',
    technicalIssues: 'None - last service 2026-03-01',
  },
  {
    busNumber: 'AP-28-CD-8890',
    totalSeats: 40,
    busType: 'Normal',
    seatType: 'Seater',
    rating: 3.5,
    driver: 'P. Sharma',
    cleaner: 'L. Das',
    conductor: 'V. Naidu',
    engineDetails: 'Tata 1512c, 150 HP',
    dailyRoute: 'Bangalore - Chennai (Express)',
    technicalIssues: 'Minor AC noise in rear cabin - scheduled check',
  },
  {
    busNumber: 'TS-07-EF-1204',
    totalSeats: 32,
    busType: 'AC',
    seatType: 'Sleeper',
    rating: 4.7,
    driver: 'A. Khan',
    cleaner: 'H. Syed',
    conductor: 'I. Ahmed',
    engineDetails: 'Volvo B11R, 370 HP',
    dailyRoute: 'Hyderabad - Bangalore (Night)',
    technicalIssues: 'None',
  },
]

const SCHEDULES = [
  {
    scheduleId: 'sch-1',
    busNumber: 'AP-09-AB-4521',
    source: 'Hyderabad',
    destination: 'Visakhapatnam',
    departureTime: '06:00',
    arrivalTime: '18:30',
    fare: 850,
  },
  {
    scheduleId: 'sch-2',
    busNumber: 'AP-28-CD-8890',
    source: 'Bangalore',
    destination: 'Chennai',
    departureTime: '22:30',
    arrivalTime: '06:00',
    fare: 650,
  },
  {
    scheduleId: 'sch-3',
    busNumber: 'TS-07-EF-1204',
    source: 'Hyderabad',
    destination: 'Bangalore',
    departureTime: '21:00',
    arrivalTime: '07:30',
    fare: 1200,
  },
  {
    scheduleId: 'sch-4',
    busNumber: 'AP-09-AB-4521',
    source: 'Vijayawada',
    destination: 'Visakhapatnam',
    departureTime: '14:00',
    arrivalTime: '19:00',
    fare: 420,
  },
]

export async function seedIfEmpty() {
  const busCount = await Bus.countDocuments()
  if (busCount === 0) {
    await Bus.insertMany(BUSES)
    console.log('Seeded buses')
  }
  const schCount = await Schedule.countDocuments()
  if (schCount === 0) {
    await Schedule.insertMany(SCHEDULES)
    console.log('Seeded schedules')
  }
}
