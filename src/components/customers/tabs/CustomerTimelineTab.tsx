import { useEffect, useState } from 'react'
import { eventsApi } from '../../../lib/api/events'
import type { SystemEvent } from '../../../types/events'
import { OceanCard } from '../../ocean'
import { Clock, Loader2, Calendar, FileText, CheckCircle, Shield, User, Info, DollarSign, Hammer } from 'lucide-react'
import { format } from 'date-fns'

const EVENT_ICONS: Record<string, any> = {
    registration_submitted: FileText,
    registration_converted: CheckCircle,
    booking_created: Calendar,
    booking_confirmed: Shield,
    booking_assigned_to_trip: Hammer,
    trip_created: Hammer,
    checkin_completed: CheckCircle,
    invoice_issued: FileText,
    invoice_paid: DollarSign,
    gear_assigned: Hammer,
    gear_returned: CheckCircle
}

export function CustomerTimelineTab({ customerId }: { customerId: string }) {
    const [events, setEvents] = useState<SystemEvent[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (customerId) loadEvents()
    }, [customerId])

    const loadEvents = async () => {
        try {
            setLoading(true)
            const data = await eventsApi.getCustomerTimeline(customerId)
            setEvents(data)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    if (events.length === 0) {
        return (
            <OceanCard className="p-12 text-center text-white/10">
                <Clock className="h-12 w-12 mx-auto mb-4 opacity-10" />
                <h3 className="text-lg font-semibold text-white">No activity yet</h3>
                <p className="text-sm text-white/40 mt-1">Timeline events will appear here as the customer interacts with the center.</p>
            </OceanCard>
        )
    }

    return (
        <div className="space-y-4">
            {events.map((event) => {
                const Icon = EVENT_ICONS[event.event_type] || Info
                return (
                    <div key={event.id} className="flex gap-4 group">
                        <div className="flex flex-col items-center">
                            <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-primary/40 transition-colors">
                                <Icon className="h-5 w-5 text-primary" />
                            </div>
                            <div className="flex-1 w-px bg-white/5 my-2" />
                        </div>
                        <div className="flex-1 pb-8">
                            <div className="flex justify-between items-start mb-1">
                                <h4 className="font-bold text-white capitalize">{event.event_type.replace(/_/g, ' ')}</h4>
                                <span className="text-xs text-white/30">{format(new Date(event.created_at), 'MMM d, yyyy • HH:mm')}</span>
                            </div>
                            <p className="text-sm text-white/60">
                                {event.entity_type.charAt(0).toUpperCase() + event.entity_type.slice(1)} Event
                            </p>
                            {event.metadata && Object.keys(event.metadata || {}).length > 0 && (
                                <div className="mt-2 p-3 bg-black/20 rounded-xl border border-white/5 text-xs text-white/40 space-y-1">
                                    {Object.entries(event.metadata).map(([k, v]) => (
                                        <div key={k} className="flex gap-2">
                                            <span className="font-bold uppercase tracking-wider">{k}:</span>
                                            <span className="truncate">{typeof v === 'object' ? JSON.stringify(v) : String(v)}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
