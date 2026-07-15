import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, RefreshCw, Armchair, AlertCircle, LayoutGrid, AlertTriangle } from 'lucide-react'
import { apiAdminSeatReport } from '../../services/api'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'

export default function AdminSeatReport() {
  const [data, setData] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const rows = await apiAdminSeatReport()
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

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
       <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Link to="/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-800 transition-colors mb-4">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <Armchair className="w-8 h-8 text-primary-600" />
            Global Seat Matrix
          </h1>
          <p className="mt-2 text-slate-600 max-w-2xl">
            Real-time occupancy status mapped across all active trips and buses.
          </p>
        </div>
        <Button onClick={load} variant="outline" className="gap-2" disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Matrix
        </Button>
      </div>

      <Card className="overflow-hidden shadow-lg border-primary-100">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center gap-4 justify-between">
          <div className="flex items-center gap-6 text-sm font-semibold">
             <div className="flex items-center gap-2 text-slate-600">
                <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm" /> Available
             </div>
             <div className="flex items-center gap-2 text-slate-600">
                <div className="w-3 h-3 rounded-full bg-rose-500 shadow-sm" /> Occupied
             </div>
          </div>
          <Badge variant="success" className="font-mono shadow-sm">
            {data.length} Total Seat Units
          </Badge>
        </div>

        {loading && data.length === 0 && (
           <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
             <RefreshCw className="w-8 h-8 animate-spin" />
             <p className="font-medium">Rendering global matrix...</p>
           </div>
        )}
        
        {error && (
           <div className="m-6 bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 flex items-start gap-3">
             <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-500" />
             <div>
                <h3 className="font-semibold">Analysis Failed</h3>
                <p className="text-sm mt-1">{error}</p>
             </div>
           </div>
        )}

        {!loading && data.length === 0 && !error && (
           <div className="flex flex-col items-center justify-center p-16 text-center">
             <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
               <LayoutGrid className="w-8 h-8 text-slate-300" />
             </div>
             <h3 className="text-lg font-semibold text-slate-900">No active seat matrices</h3>
             <p className="text-slate-500 max-w-sm mt-1">Schedules must exist and have valid trips to construct the seat grid.</p>
           </div>
        )}

        {!loading && data.length > 0 && (
          <div className="overflow-x-auto bg-white">
            <table className="w-full text-left whitespace-nowrap">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500 sticky top-0">
                <tr>
                  <th className="px-6 py-4">Trip UUID</th>
                  <th className="px-6 py-4">Flight Path</th>
                  <th className="px-6 py-4">Hardware</th>
                  <th className="px-6 py-4">Coordinate</th>
                  <th className="px-6 py-4">Lock Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((row, i) => (
                  <tr key={`${row.tripId}-${row.seatNumber}-${i}`} className="hover:bg-primary-50/30 transition-colors group">
                    <td className="px-6 py-3">
                       <code className="text-xs font-mono font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded border border-slate-200">
                          {row.tripId}
                       </code>
                    </td>
                    <td className="px-6 py-3 font-medium text-slate-800 text-sm">
                       {row.route} <span className="text-slate-400 font-normal ml-2">({row.date})</span>
                    </td>
                    <td className="px-6 py-3">
                      <Badge variant="secondary" className="font-mono text-xs">{row.busNumber}</Badge>
                    </td>
                    <td className="px-6 py-3 font-semibold text-slate-900">
                      Seat {row.seatNumber}
                    </td>
                    <td className="px-6 py-3">
                      {row.status === 'occupied' ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20">
                          <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                          Occupied
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                           <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                           Available
                        </span>
                      )}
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
