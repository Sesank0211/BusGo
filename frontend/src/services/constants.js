/** Static UI helpers (SRS cities; seat grid layout). */

export const CITIES = [
  'Hyderabad',
  'Bangalore',
  'Chennai',
  'Visakhapatnam',
  'Vijayawada',
  'Coimbatore',
]

export function getSeatLayout(totalSeats) {
  const cols = 4
  const rows = Math.ceil(totalSeats / cols)
  const out = []
  let n = 1
  for (let r = 0; r < rows; r++) {
    const rowSeats = []
    for (let c = 0; c < cols && n <= totalSeats; c++) {
      rowSeats.push(n++)
    }
    out.push(rowSeats)
  }
  return out
}

export const ADMIN_USER =
  import.meta.env.VITE_ADMIN_EMAIL || 'admin@btbs.local'
