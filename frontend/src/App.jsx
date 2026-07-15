import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import Layout from './components/Layout'
import { AdminRoute, PassengerRoute } from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Search from './pages/Search'
import BookTrip from './pages/BookTrip'
import Ticket from './pages/Ticket'
import MyBookings from './pages/MyBookings'
import Offers from './pages/Offers'
import HelpCenter from './pages/HelpCenter'
import AboutUs from './pages/AboutUs'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminBusReport from './pages/admin/AdminBusReport'
import AdminSeatReport from './pages/admin/AdminSeatReport'
import AdminPassengers from './pages/admin/AdminPassengers'
import AdminReleaseSeat from './pages/admin/AdminReleaseSeat'
import AdminRoutes from './pages/admin/AdminRoutes'

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="text-[100px] font-black grad-text leading-none mb-4">404</div>
      <h1 className="text-2xl font-bold text-slate-900 mb-3">Page not found</h1>
      <p className="text-slate-500 mb-8 max-w-sm">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div className="flex gap-3">
        <a href="/" className="btn-primary px-6 py-3 rounded-xl text-sm">Go Home</a>
        <a href="/search" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-slate-200 font-semibold text-slate-700 hover:bg-slate-50 transition-colors text-sm">Search Buses</a>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="search" element={<Search />} />
            <Route path="offers" element={<Offers />} />
            <Route path="help" element={<HelpCenter />} />
            <Route path="about" element={<AboutUs />} />
            <Route path="book/:tripId" element={<BookTrip />} />
            <Route path="ticket/:bookingId" element={<Ticket />} />
            <Route path="my-bookings" element={
              <PassengerRoute><MyBookings /></PassengerRoute>
            } />
            <Route path="admin" element={
              <AdminRoute><AdminDashboard /></AdminRoute>
            } />
            <Route path="admin/routes" element={
              <AdminRoute><AdminRoutes /></AdminRoute>
            } />
            <Route path="admin/buses" element={
              <AdminRoute><AdminBusReport /></AdminRoute>
            } />
            <Route path="admin/seats" element={
              <AdminRoute><AdminSeatReport /></AdminRoute>
            } />
            <Route path="admin/passengers" element={
              <AdminRoute><AdminPassengers /></AdminRoute>
            } />
            <Route path="admin/release" element={
              <AdminRoute><AdminReleaseSeat /></AdminRoute>
            } />
            <Route path="home" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
