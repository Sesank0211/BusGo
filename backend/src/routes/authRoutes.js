import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET } from '../config.js'
import { Passenger } from '../models/Passenger.js'

const router = Router()

function signPassengerToken(p) {
  return jwt.sign(
    { sub: p.username, role: 'passenger', pin: p.pin },
    JWT_SECRET,
    { expiresIn: '7d' }
  )
}

function signAdminToken() {
  return jwt.sign({ sub: ADMIN_EMAIL, role: 'admin' }, JWT_SECRET, { expiresIn: '1d' })
}

function genPin() {
  return `PIN${Math.floor(100000 + Math.random() * 900000)}`
}

router.post('/register', async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      phone,
      address,
      postalCode,
      city,
      country,
      username,
      password,
    } = req.body
    if (!username || !password || !firstName || !lastName || !phone || !address || !city || !postalCode || !country) {
      return res.status(400).json({ ok: false, error: 'Missing required fields.' })
    }
    const exists = await Passenger.findOne({ username })
    if (exists) {
      return res.status(400).json({ ok: false, error: 'Username already taken.' })
    }
    let pin = genPin()
    while (await Passenger.findOne({ pin })) {
      pin = genPin()
    }
    const passwordHash = await bcrypt.hash(password, 10)
    const passenger = await Passenger.create({
      username,
      passwordHash,
      pin,
      firstName,
      lastName,
      phone: phone || '',
      address: address || '',
      postalCode: postalCode || '',
      city: city || '',
      country: country || '',
    })
    const token = signPassengerToken(passenger)
    const safe = {
      pin: passenger.pin,
      firstName: passenger.firstName,
      lastName: passenger.lastName,
      phone: passenger.phone,
      username: passenger.username,
    }
    return res.json({ ok: true, token, passenger: safe, pin: passenger.pin })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ ok: false, error: 'Registration failed.' })
  }
})

router.post('/login-passenger', async (req, res) => {
  try {
    const { username, password } = req.body
    if (!username || !password) {
      return res.status(400).json({ ok: false, error: 'Username and password required.' })
    }
    const passenger = await Passenger.findOne({ username })
    if (!passenger) {
      return res.status(401).json({ ok: false, error: 'Invalid username or password.' })
    }
    const match = await bcrypt.compare(password, passenger.passwordHash)
    if (!match) {
      return res.status(401).json({ ok: false, error: 'Invalid username or password.' })
    }
    const token = signPassengerToken(passenger)
    return res.json({
      ok: true,
      token,
      passenger: {
        pin: passenger.pin,
        firstName: passenger.firstName,
        lastName: passenger.lastName,
        phone: passenger.phone,
        username: passenger.username,
      },
    })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ ok: false, error: 'Login failed.' })
  }
})

router.post('/login-admin', async (req, res) => {
  const { username, password } = req.body
  if (username === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    const token = signAdminToken()
    return res.json({ ok: true, token })
  }
  return res.status(401).json({ ok: false, error: 'Invalid admin credentials.' })
})

export default router
