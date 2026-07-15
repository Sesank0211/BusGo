export const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '')

export function getStoredSession() {
  try {
    const raw = sessionStorage.getItem('btbs_session')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  const t = token !== undefined ? token : getStoredSession()?.token
  const headers = { 'Content-Type': 'application/json' }
  if (t) headers.Authorization = `Bearer ${t}`
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body != null ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = text
  }
  if (!res.ok) {
    const msg =
      (data && typeof data === 'object' && (data.error || data.message)) ||
      (typeof data === 'string' ? data : res.statusText)
    const err = new Error(msg || 'Request failed')
    err.status = res.status
    err.body = data
    throw err
  }
  return data
}

export async function apiRegister(payload) {
  return request('/api/auth/register', { method: 'POST', body: payload, token: null })
}

export async function apiLoginPassenger(username, password) {
  return request('/api/auth/login-passenger', {
    method: 'POST',
    body: { username, password },
    token: null,
  })
}

export async function apiLoginAdmin(username, password) {
  return request('/api/auth/login-admin', {
    method: 'POST',
    body: { username, password },
    token: null,
  })
}

export async function apiTripCities() {
  return request('/api/trips/cities')
}

export async function apiSearchTrips({ source, destination, date, busType, q: queryText }) {
  const q = new URLSearchParams()
  if (source) q.set('source', source)
  if (destination) q.set('destination', destination)
  if (date) q.set('date', date)
  if (busType) q.set('busType', busType)
  if (queryText) q.set('q', queryText)
  return request(`/api/trips?${q.toString()}`)
}

export async function apiGetTrip(tripId) {
  const q = new URLSearchParams({ tripId })
  return request(`/api/trips/detail?${q.toString()}`)
}

export async function apiCreateBooking({ tripId, seatNumber, seatNumbers }) {
  const body =
    Array.isArray(seatNumbers) && seatNumbers.length > 0
      ? { tripId, seatNumbers }
      : { tripId, seatNumber }
  return request('/api/bookings', { method: 'POST', body })
}

export async function apiJoinWaitingList(tripId) {
  return request('/api/bookings', { method: 'POST', body: { tripId, joinWaitingList: true } })
}

export async function apiMyBookings() {
  return request('/api/bookings/me')
}

export async function apiGetBooking(publicId) {
  return request(`/api/bookings/${encodeURIComponent(publicId)}`)
}

export async function apiAdminPassengers() {
  return request('/api/admin/passengers')
}

export async function apiAdminBusesList() {
  return request('/api/admin/buses-list')
}

export async function apiAdminSchedules() {
  return request('/api/admin/schedules')
}

export async function apiAdminCreateSchedule(payload) {
  return request('/api/admin/schedules', { method: 'POST', body: payload })
}

export async function apiAdminBusReport() {
  return request('/api/admin/buses-report')
}

export async function apiAdminAddBus(payload) {
  return request('/api/admin/buses', { method: 'POST', body: payload })
}

export async function apiAdminSeatReport() {
  return request('/api/admin/seat-report')
}

export async function apiAdminTripIds() {
  return request('/api/admin/trip-ids')
}

export async function apiAdminReleaseSeat(tripId, seatNumber) {
  return request('/api/admin/release-seat', {
    method: 'POST',
    body: { tripId, seatNumber },
  })
}
