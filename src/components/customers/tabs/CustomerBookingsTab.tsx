import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase/client'
import { OceanCard, OceanButton, OceanBadge } from '../../ocean'
import { Calendar, Loader2, DollarSign, Clock, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'

export function CustomerBookingsTab({ customerId }: { customerId: string }) {
    const [bookings, setBookings] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (customerId) loadBookings()
    }, [customerId])

    const loadBookings = async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('bookings')
                .select('*')
                .eq('customer_id', customerId)
                .order('created_at', { ascending: false })

            if (error) throw error
            setBookings(data || [])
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

    if (bookings.length === 0) {
        return (
            <div className="text-center py-10 text-white/20">
                <Calendar className="h-10 w-10 mx-auto mb-2 opacity-10" />
                <p>No bookings found for this customer.</p>
                <Link to={`/app/bookings/new?customerId=${customerId}`} className="mt-4 inline-block">
                    <OceanButton size="sm">Create First Booking</OceanButton>
                </Link>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 gap-4">
            {bookings.map((booking) => (
                <OceanCard key={booking.id} className="p-4 hover:border-primary/30 transition-all group">
                    <Link to={`/app/bookings/${booking.id}`} className="flex justify-between items-center">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-white group-hover:text-primary transition-colors uppercase tracking-tight">
                                    {booking.booking_no || `BKG-${booking.id.slice(0, 8)}`}
                                </span>
                                <OceanBadge variant={booking.status === 'confirmed' ? 'success' : 'primary'}>
                                    {booking.status}
                                </OceanBadge>
                            </div>
                            <div className="flex gap-4 text-xs text-white/40">
                                <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {format(new Date(booking.created_at), 'MMM d, yyyy')}</span>
                                <span className="flex items-center gap-1 font-mono text-primary/60"><DollarSign className="h-3 w-3" /> {booking.total?.toLocaleString()}</span>
                            </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-white/20 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </Link>
                </OceanCard>
            ))}
        </div>
    )
}
