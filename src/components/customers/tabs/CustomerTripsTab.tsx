import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase/client'
import { OceanCard, OceanBadge } from '../../ocean'
import { Ship, Loader2, Calendar, MapPin, ChevronRight, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'

export function CustomerTripsTab({ customerId }: { customerId: string }) {
    const [trips, setTrips] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (customerId) loadTrips()
    }, [customerId])

    const loadTrips = async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('trip_roster_customers')
                .select(`
                    *,
                    trip:trips(
                        *,
                        fleet:fleet_id(*),
                        dive_sites:trip_dive_sites(dive_sites(name))
                    )
                `)
                .eq('customer_id', customerId)
                .order('created_at', { ascending: false })

            if (error) throw error
            setTrips(data || [])
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-10">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
        )
    }

    if (trips.length === 0) {
        return (
            <div className="text-center py-10 text-white/20">
                <Ship className="h-10 w-10 mx-auto mb-2 opacity-10" />
                <p>No trips found for this customer.</p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 gap-4">
            {trips.map((entry) => {
                const trip = entry.trip
                if (!trip) return null
                return (
                    <OceanCard key={entry.id} className="p-4 hover:border-primary/30 transition-all group">
                        <Link to={`/app/trips/${trip.id}`} className="flex justify-between items-center">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-white group-hover:text-primary transition-colors">
                                        {trip.title}
                                    </span>
                                    <OceanBadge variant={trip.status === 'completed' ? 'success' : 'primary'}>
                                        {trip.status}
                                    </OceanBadge>
                                </div>
                                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/40">
                                    <span className="flex items-center gap-1">
                                        <Calendar className="h-3 w-3" />
                                        {format(new Date(trip.starts_at), 'MMM d, HH:mm')}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Ship className="h-3 w-3" />
                                        {trip.fleet?.name || 'No Boat'}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <MapPin className="h-3 w-3" />
                                        {trip.dive_sites?.[0]?.dive_sites?.name || 'Multiple Sites'}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <User className="h-3 w-3" />
                                        Status: <span className="text-primary/60 font-bold uppercase tracking-tighter ml-0.5">{entry.status}</span>
                                    </span>
                                </div>
                            </div>
                            <ChevronRight className="h-5 w-5 text-white/20 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                        </Link>
                    </OceanCard>
                )
            })}
        </div>
    )
}
