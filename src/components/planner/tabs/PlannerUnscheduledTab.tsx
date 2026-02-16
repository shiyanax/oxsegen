import { useEffect, useState } from 'react'
import { bookingsApi } from '../../../lib/api/bookings'
import { tripsApi } from '../../../lib/api/trips'
import { OceanCard, OceanButton, OceanBadge } from '../../ocean'
import { ShoppingBag, Loader2, Calendar, User, ChevronRight, MapPin } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'react-hot-toast'

interface Props {
    date: Date;
}

export function PlannerUnscheduledTab({ date }: Props) {
    const [items, setItems] = useState<any[]>([])
    const [trips, setTrips] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [assigning, setAssigning] = useState<string | null>(null)

    useEffect(() => {
        loadData()
    }, [date])

    const loadData = async () => {
        try {
            setLoading(true)
            const [unscheduled, dayTrips] = await Promise.all([
                bookingsApi.listUnscheduledItems(),
                tripsApi.list({
                    start: new Date(date.setHours(0, 0, 0, 0)).toISOString(),
                    end: new Date(date.setHours(23, 59, 59, 999)).toISOString()
                })
            ])
            setItems(unscheduled || [])
            setTrips(dayTrips || [])
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const handleAssign = async (itemId: string, tripId: string) => {
        try {
            setAssigning(itemId)
            await bookingsApi.assignItemToTrip(itemId, tripId)
            toast.success('Item assigned to trip')
            loadData()
        } catch (error: any) {
            toast.error(error.message || 'Failed to assign item')
        } finally {
            setAssigning(null)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    if (items.length === 0) {
        return (
            <div className="text-center py-20 text-white/20">
                <ShoppingBag className="h-12 w-12 mx-auto mb-4 opacity-10" />
                <h3 className="text-xl font-bold">All caught up</h3>
                <p>No unscheduled booking items found.</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
                {items.map((item) => (
                    <OceanCard key={item.id} className="p-4 flex flex-col md:flex-row justify-between gap-4">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <OceanBadge variant="primary" size="sm">{item.item_type}</OceanBadge>
                                <span className="font-bold text-white">{item.title}</span>
                            </div>
                            <div className="flex flex-wrap gap-4 text-xs text-white/40 font-bold uppercase tracking-tight">
                                <span className="flex items-center gap-1"><User className="h-3 w-3 text-primary" /> {item.booking?.customer?.full_name}</span>
                                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Booked {format(new Date(item.created_at), 'MMM d')}</span>
                                {item.scheduled_date && (
                                    <span className="flex items-center gap-1 text-primary"><MapPin className="h-3 w-3" /> Requested for {format(new Date(item.scheduled_date), 'MMM d')}</span>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {trips.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    <span className="text-[10px] text-white/40 uppercase font-black tracking-widest self-center mr-2">Assign to:</span>
                                    {trips.map(trip => (
                                        <OceanButton
                                            key={trip.id}
                                            variant="secondary"
                                            size="sm"
                                            disabled={assigning === item.id}
                                            onClick={() => handleAssign(item.id, trip.id)}
                                        >
                                            {trip.title} ({trip.capacity_reserved}/{trip.capacity_total})
                                        </OceanButton>
                                    ))}
                                </div>
                            ) : (
                                <span className="text-xs text-red-400/50 italic px-3 py-1 bg-red-400/5 border border-red-400/10 rounded-lg">No trips on this date</span>
                            )}
                        </div>
                    </OceanCard>
                ))}
            </div>
        </div>
    )
}
