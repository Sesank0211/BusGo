import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, RefreshCw, BusFront, Wrench, Users, Settings, Fingerprint, CalendarDays, Plus, Info } from 'lucide-react'
import { apiAdminBusReport, apiAdminAddBus } from '../../services/api'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Input from '../../components/ui/Input'

export default function AdminBusReport() {
  const [data, setData] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [formData, setFormData] = useState({
    busNumber: '',
    totalSeats: '40',
    busType: 'Normal',
    driver: '',
    cleaner: '',
    conductor: '',
    engineDetails: '',
    dailyRoute: '',
    technicalIssues: ''
  })

  async function load() {
    setLoading(true)
    setError('')
    try {
      const rows = await apiAdminBusReport()
      setData(Array.isArray(rows) ? rows : [])
    } catch (e) {
      setError(e.message || 'Failed to load report.')
      setData([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function handleInputChange(e) {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    setIsSubmitting(true)
    
    try {
      await apiAdminAddBus({
        ...formData,
        totalSeats: parseInt(formData.totalSeats, 10)
      })
      setIsModalOpen(false)
      setFormData({
        busNumber: '',
        totalSeats: '40',
        busType: 'Normal',
        driver: '',
        cleaner: '',
        conductor: '',
        engineDetails: '',
        dailyRoute: '',
        technicalIssues: ''
      })
      load()
    } catch (e) {
      setFormError(e.message || 'Failed to add bus.')
    } finally {
      setIsSubmitting(false)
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
            <BusFront className="w-8 h-8 text-primary-600" />
            Fleet Diagnostics
          </h1>
          <p className="mt-2 text-slate-600 max-w-2xl">
            Global view of all bus units. Monitor crew assignments, technical logs, capacity limits, and passenger history.
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={load} variant="outline" className="gap-2" disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={() => setIsModalOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Add New Bus
          </Button>
        </div>
      </div>

      {loading && data.length === 0 && (
         <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
            <RefreshCw className="w-10 h-10 animate-spin" />
            <p className="font-medium text-slate-600">Syncing with fleet databases...</p>
         </div>
      )}
      
      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 flex items-start gap-3">
          <Wrench className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-500" />
          <div>
            <h3 className="font-semibold">System Error</h3>
            <p className="mt-1 text-sm">{error}</p>
          </div>
        </div>
      )}

      {!loading && data.length === 0 && !error && (
         <Card className="flex flex-col items-center justify-center p-16 text-center shadow-sm">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
            <BusFront className="w-8 h-8 text-slate-300" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">No buses enrolled</h3>
          <p className="text-slate-500 max-w-sm mt-1">Add buses to the database root to see fleet diagnostics here.</p>
          <Button onClick={() => setIsModalOpen(true)} className="mt-6 gap-2">
            <Plus className="w-4 h-4" /> Enroll First Bus
          </Button>
        </Card>
      )}

      {!loading && data.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          {data.map((bus) => (
            <Card key={bus.busNumber} className="overflow-hidden border border-slate-200 shadow-md hover:shadow-lg transition-transform hover:-translate-y-1 group duration-300 flex flex-col">
              <div className="p-6 border-b border-slate-100 bg-slate-50 relative overflow-hidden">
                <div className="absolute right-0 top-0 w-32 h-32 bg-primary-100 rounded-bl-[100px] opacity-50 z-0"></div>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white rounded-xl shadow-xs flex items-center justify-center border border-slate-200 text-slate-600">
                        <BusFront className="w-5 h-5 flex-shrink-0" />
                      </div>
                      <div>
                         <h2 className="text-2xl font-black text-slate-900 leading-none">{bus.busNumber}</h2>
                         <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">License Plate</p>
                      </div>
                    </div>
                    <Badge variant={bus.busType === 'AC' ? 'primary' : 'secondary'} className="text-sm shadow-sm">
                      {bus.busType} Coach
                    </Badge>
                  </div>
                  
                  <div className="mt-4 flex items-center gap-2 text-slate-700 bg-white/60 p-3 rounded-lg border border-slate-200/50 backdrop-blur-sm">
                    <Fingerprint className="w-4 h-4 text-primary-500 flex-shrink-0" />
                    <span className="font-medium text-sm truncate" title={bus.dailyRoute}>{bus.dailyRoute || 'No standard route assigned'}</span>
                  </div>
                </div>
              </div>
              
              <div className="p-6 grid grid-cols-2 gap-y-6 gap-x-4 flex-grow">
                <div>
                  <div className="flex items-center gap-2 text-slate-500 mb-1.5">
                    <Settings className="w-4 h-4" />
                    <p className="text-xs font-bold uppercase tracking-wider">Crew Ops</p>
                  </div>
                  <p className="font-semibold text-slate-900">{bus.driver || 'TBD'}</p>
                  <p className="text-sm text-slate-500 mt-0.5">Assist: {bus.cleaner || 'None'} &amp; {bus.conductor || 'None'}</p>
                </div>
                
                <div>
                  <div className="flex items-center gap-2 text-slate-500 mb-1.5">
                    <Users className="w-4 h-4" />
                    <p className="text-xs font-bold uppercase tracking-wider">Capacity</p>
                  </div>
                  <p className="font-semibold text-slate-900 text-xl">{bus.totalSeats} <span className="text-sm font-normal text-slate-500">seats</span></p>
                  <p className="text-sm text-slate-500 mt-0.5">{bus.bookingsCount} historically booked</p>
                </div>
                
                <div className="col-span-2 bg-slate-50/50 -mx-6 px-6 py-4 border-y border-slate-100">
                  <div className="flex items-center gap-2 text-red-500 mb-2">
                    <Wrench className="w-4 h-4" />
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-700">Maintenance &amp; Tech Logs</p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                     <div>
                       <p className="text-xs font-medium text-slate-500 mb-0.5">Engine Spec</p>
                       <p className="text-sm font-semibold text-slate-800">{bus.engineDetails || 'Standard default'}</p>
                     </div>
                     <div>
                       <p className="text-xs font-medium text-slate-500 mb-0.5">Known Issues</p>
                       {bus.technicalIssues && bus.technicalIssues.toLowerCase() !== 'none' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2 py-1 text-xs font-bold text-amber-800 ring-1 ring-inset ring-amber-600/20">
                            Action Required: {bus.technicalIssues}
                          </span>
                       ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-800 ring-1 ring-inset ring-emerald-600/20">
                            Clear
                          </span>
                       )}
                     </div>
                  </div>
                </div>
              </div>
              
              <div className="border-t border-slate-100 p-6 bg-slate-50/30">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-slate-600">
                    <CalendarDays className="w-4 h-4" />
                    <h3 className="text-sm font-bold text-slate-800">Recent Ledger</h3>
                  </div>
                </div>
                
                {bus.recentBookings?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {bus.recentBookings.map((b) => (
                      <div key={b.id} className="flex flex-col bg-white border border-slate-200 rounded-lg p-2.5 shadow-xs flex-1 min-w-[120px]">
                        <span className="text-xs font-medium text-slate-500 mb-1">{b.date}</span>
                        <div className="flex items-center justify-between">
                           <span className="font-mono text-xs font-bold text-primary-700 bg-primary-50 px-1.5 py-0.5 rounded">Seat {b.seatNumber}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 italic py-2">No bookings recorded on this unit yet.</p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add Bus Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Enroll New Bus Unit"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {formError && (
            <div className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl text-sm flex items-center gap-2">
              <Info className="w-4 h-4" /> {formError}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Bus Number / License Plate"
              name="busNumber"
              value={formData.busNumber}
              onChange={handleInputChange}
              placeholder="e.g. EB-1024"
              required
            />
            <Input
              label="Total Seating Capacity"
              name="totalSeats"
              type="number"
              value={formData.totalSeats}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">Coach Type</label>
            <div className="flex gap-4">
              {['Normal', 'AC'].map(type => (
                <label key={type} className="flex-1">
                  <input
                    type="radio"
                    name="busType"
                    value={type}
                    checked={formData.busType === type}
                    onChange={handleInputChange}
                    className="sr-only peer"
                  />
                  <div className="flex items-center justify-center p-3 text-sm font-semibold rounded-xl border-2 border-slate-100 bg-white peer-checked:border-primary-600 peer-checked:bg-primary-50 peer-checked:text-primary-700 cursor-pointer transition-all hover:bg-slate-50">
                    {type} Coach
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <Input
              label="Primary Driver"
              name="driver"
              value={formData.driver}
              onChange={handleInputChange}
              placeholder="Full Name"
            />
            <Input
              label="Conductor"
              name="conductor"
              value={formData.conductor}
              onChange={handleInputChange}
              placeholder="Full Name"
            />
            <Input
              label="Cleaner"
              name="cleaner"
              value={formData.cleaner}
              onChange={handleInputChange}
              placeholder="Full Name"
            />
          </div>

          <Input
            label="Daily Standard Route"
            name="dailyRoute"
            value={formData.dailyRoute}
            onChange={handleInputChange}
            placeholder="e.g. City A to City B (Express)"
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Engine / Tech Details"
              name="engineDetails"
              value={formData.engineDetails}
              onChange={handleInputChange}
              placeholder="e.g. Volvo B11R"
            />
            <Input
              label="Known Technical Issues"
              name="technicalIssues"
              value={formData.technicalIssues}
              onChange={handleInputChange}
              placeholder="None"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="px-8"
            >
              {isSubmitting ? 'Registering...' : 'Enroll Bus Unit'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
