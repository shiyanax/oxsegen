import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase/client'
import { OceanCard, OceanBadge, OceanButton } from '../../ocean'
import { User, Loader2, Calendar, MapPin, ChevronRight, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'

interface Props {
    date: Date;
}

export function PlannerRegistrationsTab({ date }: Props) {
    const [registrations, setRegistrations] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadRegistrations()
    }, [date])

    const loadRegistrations = async () => {
        try {
            setLoading(true)
            const todayStr = format(date, 'yyyy-MM-dd')
            // Show registrations arriving today or in next 3 days
            const { data, error } = await supabase
                .from('registrations')
                .select('*')
                .eq('status', 'pending')
                .gte('arrival_date', todayStr)
                .order('arrival_date', { ascending: true })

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
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    if (registrations.length === 0) {
        return (
            <div className="text-center py-20 text-white/20">
                <User className="h-12 w-12 mx-auto mb-4 opacity-10" />
                <h3 className="text-xl font-bold">No upcoming arrivals</h3>
                <p>No pending registrations for the selected period.</p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {registrations.map((reg) => (
                <OceanCard key={reg.id} className="p-5 hover:border-primary/40 transition-all group relative overflow-hidden">
                    <div className="space-y-4">
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold">
                                    {reg.full_name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-bold text-white group-hover:text-primary transition-colors">{reg.full_name}</h3>
                                    <p className="text-[10px] text-white/40 font-bold uppercase tracking-tight">{reg.nationality || 'Unknown'}</p>
                                </div>
                            </div>
                            <OceanBadge variant="primary">PENDING</OceanBadge>
                        </div>

                        <div className="grid grid-cols-2 gap-4 bg-white/5 p-3 rounded-xl border border-white/5">
                            <div>
                                <p className="text-[8px] font-black uppercase tracking-[0.2em] text-white/20 mb-1">Arrival</p>
                                <p className="text-xs text-white font-bold">{reg.arrival_date ? format(new Date(reg.arrival_date), 'MMM d, yyyy') : 'No Date'}</p>
                            </div>
                            <div>
                                <p className="text-[8px] font-black uppercase tracking-[0.2em] text-white/20 mb-1">Departure</p>
                                <p className="text-xs text-white/60">{reg.departure_date ? format(new Date(reg.departure_date), 'MMM d, yyyy') : 'No Date'}</p>
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-white/5">
                            <div className="flex items-center gap-2 text-[10px] text-white/30 font-bold uppercase tracking-widest">
                                <Info className="h-3 w-3" />
                                {reg.source}
                            </div>
                            <Link to={`/app/registrations/${reg.id}`}>
                                <OceanButton variant="ghost" size="sm" className="h-8">
                                    Process <ChevronRight className="h-4 w-4 ml-1" />
                                </OceanButton>
                            </Link>
                        </div>
                    </div>
                </OceanCard>
            ))}
        </div>
    )
}
