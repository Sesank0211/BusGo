import jwt from 'jsonwebtoken'
import { JWT_SECRET } from '../config.js'

export function authRequired(req, res, next) {
  const h = req.headers.authorization
  const token = h?.startsWith('Bearer ') ? h.slice(7) : null
  if (!token) {
    return res.status(401).json({ error: 'Missing token.' })
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.user = {
      username: payload.sub,
      role: payload.role,
      pin: payload.pin,
    }
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' })
  }
}

export function passengerOnly(req, res, next) {
  if (req.user?.role !== 'passenger') {
    return res.status(403).json({ error: 'Passenger access only.' })
  }
  next()
}

export function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access only.' })
  }
  next()
}
