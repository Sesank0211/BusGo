import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../src/app';
import * as dbHandler from '../dbHandler';
import { Bus } from '../../src/models/Bus';
import { Schedule } from '../../src/models/Schedule';
import { Passenger } from '../../src/models/Passenger';
import { Booking } from '../../src/models/Booking';
import { JWT_SECRET } from '../../src/config';

describe('Booking Integration Test', () => {
  let token;
  let tripId;
  const username = 'testuser';

  beforeAll(async () => {
    await dbHandler.connect();
  });

  afterAll(async () => {
    await dbHandler.closeDatabase();
  });

  beforeEach(async () => {
    await dbHandler.clearDatabase();

    // 1. Seed a Bus
    const bus = await Bus.create({
      busNumber: 'TEST-101',
      totalSeats: 40,
      busType: 'AC'
    });

    // 2. Seed a Schedule
    const schedule = await Schedule.create({
      scheduleId: 'SCH-001',
      busNumber: 'TEST-101',
      source: 'City A',
      destination: 'City B',
      departureTime: '10:00 AM',
      arrivalTime: '02:00 PM',
      fare: 500
    });

    tripId = `SCH-001__2026-05-20`;

    // 3. Seed a Passenger
    await Passenger.create({
      username: username,
      passwordHash: 'hashedpassword',
      pin: '1234',
      firstName: 'Test',
      lastName: 'User',
      phone: '1234567890',
      address: '123 Main St',
      postalCode: '12345',
      city: 'Test City',
      country: 'Test Country'
    });

    // 4. Generate JWT token
    token = jwt.sign({ sub: username, role: 'passenger', pin: '1234' }, JWT_SECRET);
  });

  it('should successfully create a booking and update MongoDB', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        tripId: tripId,
        seatNumbers: [5, 6]
      });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.bookings).toHaveLength(2);

    // Verify database state
    const bookingsInDb = await Booking.find({ tripId: tripId });
    expect(bookingsInDb).toHaveLength(2);
    expect(bookingsInDb.map(b => b.seatNumber)).toContain(5);
    expect(bookingsInDb.map(b => b.seatNumber)).toContain(6);
  });

  it('should return 409 conflict when booking an already taken seat', async () => {
    // Manually create an existing booking
    await Booking.create({
      publicId: 'BK-EXISTING',
      tripId: tripId,
      seatNumber: 10,
      username: 'otheruser',
      passengerPin: '9999',
      amount: 500,
      paymentId: 'PAY-EXISTING',
      source: 'City A',
      destination: 'City B',
      date: '2026-05-20',
      departureTime: '10:00 AM',
      busNumber: 'TEST-101',
      busType: 'AC'
    });

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        tripId: tripId,
        seatNumbers: [10] // Seat 10 is already taken
      });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/no longer available/);
  });
});
