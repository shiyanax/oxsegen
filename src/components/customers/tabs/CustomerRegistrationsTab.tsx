import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase/client'
import { OceanCard, OceanButton, OceanBadge } from '../../ocean'
import { FileText, Loader2, Calendar, MapPin, CheckCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'

export function CustomerRegistrationsTab({ customerId }: { customerId: string }) {
    const [registrations, setRegistrations] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (customerId) loadRegistrations()
    }, [customerId])

    const loadRegistrations = async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('registrations')
                .select('*')
                .eq('created_customer_id', customerId)
                .order('created_at', { ascending: false })

            if (error) throw error
            setRegistrations(data || [])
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

    if (registrations.length === 0) {
        return (
            <div className="text-center py-10 text-white/20">
                <FileText className="h-10 w-10 mx-auto mb-2 opacity-10" />
                <p>No registrations found for this customer.</p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 gap-4">
            {registrations.map((reg) => (
                <OceanCard key={reg.id} className="p-4 hover:border-primary/30 transition-all group">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-white group-hover:text-primary transition-colors">
                                    Registration {format(new Date(reg.created_at), 'dd MMM yyyy')}
                                </span>
                                <OceanBadge variant={reg.status === 'converted' ? 'success' : 'primary'}>
                                    {reg.status}
                                </OceanBadge>
                            </div>
                            <div className="flex gap-4 text-xs text-white/40">
                                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {reg.arrival_date ? format(new Date(reg.arrival_date), 'MMM d') : 'No Arrival'}</span>
                                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {reg.source === 'online' ? 'Online' : 'Walk-In'}</span>
                            </div>
                        </div>
                        <Link to={`/app/registrations/${reg.id}`}>
                            <OceanButton variant="ghost" size="sm">Details</OceanButton>
                        </Link>
                    </div>
                </OceanCard>
            ))}
        </div>
    )
}
