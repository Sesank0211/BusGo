import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, PlusCircle, Bus, MapPin, Clock, IndianRupee, RefreshCw, Send } from 'lucide-react'
import { apiAdminBusesList, apiAdminCreateSchedule, apiAdminSchedules } from '../../services/api'
import { CITIES } from '../../services/constants'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'

const emptyForm = {
  busNumber: '',
  source: '',
  destination: '',
  departureTime: '',
  arrivalTime: '',
  fare: '',
}

export default function AdminRoutes() {
  const [buses, setBuses] = useState([])
  const [schedules, setSchedules] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function refresh() {
    setLoading(true)
    setError('')
    try {
      const [bList, sList] = await Promise.all([apiAdminBusesList(), apiAdminSchedules()])
      setBuses(Array.isArray(bList) ? bList : [])
      setSchedules(Array.isArray(sList) ? sList : [])
    } catch (e) {
      setError(e.message || 'Failed to load data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  function updateField(e) {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      if (form.source.trim().toLowerCase() === form.destination.trim().toLowerCase()) {
        setError('Source and destination must be different.')
        setSaving(false)
        return
      }
      const payload = {
        busNumber: form.busNumber,
        source: form.source.trim(),
        destination: form.destination.trim(),
        departureTime: form.departureTime,
        arrivalTime: form.arrivalTime,
        fare: Number(form.fare),
      }
      const res = await apiAdminCreateSchedule(payload)
      if (res?.ok) {
        setSuccess('Route successfully created and propagated to live searches.')
        setForm(emptyForm)
        await refresh()
      } else {
        setError(res?.error || 'Could not add route.')
      }
    } catch (e) {
      setError(e.message || 'Could not add route.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Link to="/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-800 transition-colors mb-4">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <MapPin className="w-8 h-8 text-primary-600" />
            Route Management
          </h1>
          <p className="mt-2 text-slate-600 max-w-2xl">
            Configure new schedules by assigning fleet vehicles to destination pairs. Changes are instantly live.
          </p>
        </div>
        <Button onClick={refresh} variant="outline" className="gap-2" disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Registry
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card className="sticky top-24 shadow-xl border-primary-100">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 rounded-t-2xl">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-primary-600" /> Add New Route
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-5 flex flex-col h-full">
              <div>
                <label htmlFor="busNumber" className="block text-sm font-semibold text-slate-700 mb-1">
                  Fleet Vehicle
                </label>
                <div className="relative">
                  <Bus className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <select
                    id="busNumber"
                    name="busNumber"
                    required
                    value={form.busNumber}
                    onChange={updateField}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all appearance-none"
                  >
                    <option value="">Select bus...</option>
                    {buses.map((b) => (
                      <option key={b.busNumber} value={b.busNumber}>
                        {b.busNumber} ({b.busType}) — {b.totalSeats} seats
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="source" className="block text-sm font-semibold text-slate-700 mb-1">Source</label>
                  <Input
                    id="source"
                    name="source"
                    list="admin-city-suggestions"
                    required
                    placeholder="e.g. Pune"
                    value={form.source}
                    onChange={updateField}
                    icon={MapPin}
                  />
                </div>
                <div>
                  <label htmlFor="destination" className="block text-sm font-semibold text-slate-700 mb-1">Target</label>
                  <Input
                    id="destination"
                    name="destination"
                    list="admin-city-suggestions"
                    required
                    placeholder="e.g. Mumbai"
                    value={form.destination}
                    onChange={updateField}
                    icon={MapPin}
                  />
                </div>
                 <datalist id="admin-city-suggestions">
                    {CITIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="departureTime" className="block text-sm font-semibold text-slate-700 mb-1">Departure</label>
                  <Input
                    id="departureTime"
                    name="departureTime"
                    type="time"
                    required
                    value={form.departureTime}
                    onChange={updateField}
                    icon={Clock}
                  />
                </div>
                <div>
                  <label htmlFor="arrivalTime" className="block text-sm font-semibold text-slate-700 mb-1">Arrival</label>
                  <Input
                    id="arrivalTime"
                    name="arrivalTime"
                    type="time"
                    required
                    value={form.arrivalTime}
                    onChange={updateField}
                    icon={Clock}
                  />
                </div>
              </div>

              <div className="pt-2">
                <label htmlFor="fare" className="block text-sm font-semibold text-slate-700 mb-1">Base Fare (₹)</label>
                <Input
                  id="fare"
                  name="fare"
                  type="number"
                  min={0}
                  step={1}
                  required
                  value={form.fare}
                  onChange={updateField}
                  icon={IndianRupee}
                  placeholder="0.00"
                />
              </div>

              {error && (
                <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg border border-red-100 flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 flex-shrink-0" />
                  {error}
                </div>
              )}
              {success && (
                <div className="bg-emerald-50 text-emerald-800 text-sm p-3 rounded-lg border border-emerald-100 flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                  {success}
                </div>
              )}

              <Button
                type="submit"
                className="w-full mt-4 h-12 text-base gap-2"
                disabled={saving || loading}
              >
                {saving ? (
                  <>Processing <RefreshCw className="w-4 h-4 animate-spin" /></>
                ) : (
                  <>Create Schedule <Send className="w-4 h-4" /></>
                )}
              </Button>
            </form>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="overflow-hidden shadow-lg h-full">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Active Schedules Registry</h2>
              <Badge variant="success" className="font-mono text-xs shadow-sm">
                {schedules.length} Live Routes
              </Badge>
            </div>
            
            <div className="overflow-x-auto bg-white">
              {loading && schedules.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 text-slate-400 gap-3">
                  <RefreshCw className="w-8 h-8 animate-spin" />
                  <p>Loading master schedule...</p>
                </div>
              ) : schedules.length === 0 ? (
                 <div className="flex flex-col items-center justify-center p-16 text-center">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                    <MapPin className="w-8 h-8 text-slate-300" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">No active schedules</h3>
                  <p className="text-slate-500 max-w-sm mt-1">Use the panel on the left to initialize your first operational route.</p>
                </div>
              ) : (
                <table className="w-full text-left whitespace-nowrap">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500 drop-shadow-sm sticky top-0">
                    <tr>
                      <th className="px-6 py-4">ID</th>
                      <th className="px-6 py-4">Fleet No</th>
                      <th className="px-6 py-4">Terminals</th>
                      <th className="px-6 py-4">Timings</th>
                      <th className="px-6 py-4 whitespace-nowrap">Base Fare</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {schedules.map((s) => (
                      <tr key={s.scheduleId} className="hover:bg-primary-50/30 transition-colors group">
                        <td className="px-6 py-4">
                          <code className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-1 rounded border border-slate-200">{s.scheduleId}</code>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                             <Bus className="w-4 h-4 text-slate-400 group-hover:text-primary-500 transition-colors" />
                             <span className="font-semibold text-slate-900">{s.busNumber}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                            {s.source} <ArrowLeft className="w-3 h-3 text-slate-300 rotate-180" /> {s.destination}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                           <div className="flex items-center gap-1.5 text-sm text-slate-600">
                              <span className="font-medium text-slate-900">{s.departureTime}</span> – {s.arrivalTime}
                           </div>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant="primary" className="font-bold">
                            ₹{s.fare}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
