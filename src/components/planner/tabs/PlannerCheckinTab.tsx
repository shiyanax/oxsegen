import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase/client'
import { OceanCard, OceanBadge, OceanButton } from '../../ocean'
import { UserCheck, Loader2, Calendar, Shield, ExternalLink, AlertCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'

interface Props {
    date: Date;
}

export function PlannerCheckinTab({ date }: Props) {
    const [roster, setRoster] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadRoster()
    }, [date])

    const loadRoster = async () => {
        try {
            setLoading(true)
            const todayStr = format(date, 'yyyy-MM-dd')

            // Get all customer roster entries for trips on this date
            const { data, error } = await supabase
                .from('trip_roster_customers')
                .select(`
                    *,
                    customer:customers(*, flags:customer_flags(*)),
                    trip:trips(*)
                `)
                .neq('status', 'checked_in')
                .eq('trip_date', todayStr)
                .order('created_at', { ascending: true })

            if (error) throw error
            setRoster(data || [])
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

    if (roster.length === 0) {
        return (
            <div className="text-center py-20 text-white/20">
                <UserCheck className="h-12 w-12 mx-auto mb-4 opacity-10" />
                <h3 className="text-xl font-bold">Check-in complete</h3>
                <p>All customers for today are either checked in or not scheduled.</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {roster.map((entry) => (
                    <OceanCard key={entry.id} className="p-5 flex flex-col sm:flex-row justify-between gap-4">
                        <div className="space-y-4 flex-1">
                            <div className="flex items-center gap-3">
                                <div className="h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-primary font-bold overflow-hidden relative">
                                    {entry.customer?.full_name?.charAt(0)}
                                    <div className="absolute inset-0 bg-primary/5 animate-pulse" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-lg">{entry.customer?.full_name}</h3>
                                    <div className="flex items-center gap-2 text-xs text-white/40 font-bold uppercase tracking-tight">
                                        <Shield className="h-3 w-3" />
                                        For Trip: <span className="text-primary/60">{entry.trip?.title}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                {entry.customer?.flags?.medical_pending && (
                                    <OceanBadge variant="primary" className="bg-amber-500/10 border-amber-500/20 text-amber-500">MEDICAL PENDING</OceanBadge>
                                )}
                                {entry.customer?.flags?.cert_missing && (
                                    <OceanBadge variant="primary" className="bg-red-500/10 border-red-500/20 text-red-500">CERT MISSING</OceanBadge>
                                )}
                                {!entry.customer?.flags?.medical_pending && !entry.customer?.flags?.cert_missing && (
                                    <OceanBadge variant="success">READY TO DIVE</OceanBadge>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col sm:items-end justify-between gap-2 border-t sm:border-t-0 sm:border-l border-white/5 pt-4 sm:pt-0 sm:pl-6">
                            <div className="text-right">
                                <p className="text-[10px] text-white/20 uppercase font-black tracking-[0.2em] mb-1 text-center sm:text-right">CURRENT STATUS</p>
                                <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs text-white/60 font-mono text-center sm:text-right">
                                    {entry.status.toUpperCase()}
                                </div>
                            </div>
                            <Link to={`/app/trips/${entry.trip_id}/checkin`}>
                                <OceanButton size="sm" className="w-full sm:w-auto">
                                    Open Check-in <ExternalLink className="h-4 w-4 ml-2" />
                                </OceanButton>
                            </Link>
                        </div>
                    </OceanCard>
                ))}
            </div>
        </div>
    )
}
