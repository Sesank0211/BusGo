import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export function PassengerRoute({ children }) {
  const { isPassenger } = useAuth()
  const loc = useLocation()
  if (!isPassenger) {
    return <Navigate to="/login" state={{ from: loc.pathname }} replace />
  }
  return children
}

export function AdminRoute({ children }) {
  const { isAdmin } = useAuth()
  const loc = useLocation()
  if (!isAdmin) {
    return <Navigate to="/login" state={{ from: loc.pathname, admin: true }} replace />
  }
  return children
}
