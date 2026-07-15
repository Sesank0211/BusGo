import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Users, RefreshCw, AlertCircle, Phone, MapPin, User, Calendar } from 'lucide-react'
import { apiAdminPassengers } from '../../services/api'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'

export default function AdminPassengers() {
  const [passengers, setPassengers] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const data = await apiAdminPassengers()
      setPassengers(Array.isArray(data) ? data : [])
    } catch (e) {
      setError(e.message || 'Failed to load passengers.')
      setPassengers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])
  
  const filteredPassengers = passengers.filter(p => 
    p.firstName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.pin.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Link to="/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-800 transition-colors mb-4">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <Users className="w-8 h-8 text-primary-600" />
            Passenger Directory
          </h1>
          <p className="mt-2 text-slate-600 max-w-2xl">
            Complete registry of all enrolled application users. Search by name, email, or exact PIN.
          </p>
        </div>
        <Button onClick={load} variant="outline" className="gap-2" disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Sync Directory
        </Button>
      </div>

      <Card className="overflow-hidden shadow-lg border-primary-100">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center gap-4 justify-between">
          <div className="relative w-full sm:max-w-md">
             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Users className="h-5 w-5 text-slate-400" />
             </div>
             <input
               type="text"
               placeholder="Search by name, PIN, or email..."
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-xl leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-all"
             />
          </div>
          <Badge variant="primary" className="font-mono shadow-sm">
            {filteredPassengers.length} Total Registered
          </Badge>
        </div>

        {loading && passengers.length === 0 && (
           <div className="flex flex-col items-center justify-center p-16 text-slate-400 gap-3">
             <RefreshCw className="w-8 h-8 animate-spin" />
             <p>Loading directory...</p>
           </div>
        )}
        
        {error && (
           <div className="m-6 bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 flex items-start gap-3">
             <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-500" />
             <p className="text-sm">{error}</p>
           </div>
        )}

        {!loading && filteredPassengers.length === 0 && !error && (
           <div className="flex flex-col items-center justify-center p-16 text-center">
             <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
               <Users className="w-8 h-8 text-slate-300" />
             </div>
             <h3 className="text-lg font-semibold text-slate-900">No passengers found</h3>
             <p className="text-slate-500 max-w-sm mt-1">Adjust your search parameters or wait for new registrations.</p>
           </div>
        )}

        {!loading && filteredPassengers.length > 0 && (
          <div className="overflow-x-auto bg-white">
            <table className="w-full text-left whitespace-nowrap">
              <thead className="bg-slate-50 border-y border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">Passenger</th>
                  <th className="px-6 py-4">Auth PIN</th>
                  <th className="px-6 py-4">Contact</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPassengers.map((p) => (
                  <tr key={p.username} className="hover:bg-primary-50/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold relative overflow-hidden border border-primary-200">
                          {p.firstName[0]}{p.lastName[0]}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{p.firstName} {p.lastName}</p>
                          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><User className="w-3 h-3"/> {p.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                       <code className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded border border-slate-200 select-all group-hover:bg-primary-100 group-hover:text-primary-800 transition-colors">{p.pin}</code>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                         <Phone className="w-4 h-4 text-slate-400" />
                         {p.phone || <span className="italic opacity-50">Unlinked</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex items-center gap-2 text-sm text-slate-600">
                         <MapPin className="w-4 h-4 text-slate-400" />
                         <span className="truncate max-w-[200px]" title={`${p.city}, ${p.country}`}>{p.city || 'Unknown'}, {p.country}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : 'Legacy Data'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
