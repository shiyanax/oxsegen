import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Calendar as CalendarIcon, Ship, Trash2, Clock, RefreshCw } from 'lucide-react'
import { OceanButton, OceanCard, OceanBadge, OceanPageHeader } from '../../../components/ocean'
import { sessionsApi } from '../../../lib/api/bookings';
import { supabase } from '../../../lib/supabase/client';
import type { ScheduledSession } from '../../../types/bookings';
import { format } from 'date-fns';
import { toastSuccess, toastError } from '../../../components/ui/Toast';

export default function SessionsListPage() {
    const navigate = useNavigate();
    const [sessions, setSessions] = useState<ScheduledSession[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const data = await sessionsApi.list();
            setSessions(data);
        } catch (error) {
            toastError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!confirm('Are you sure? This will not delete bookings but will unlink them.')) return;
        try {
            const { error } = await supabase.from('scheduled_sessions').delete().eq('id', id);
            if (error) throw error;
            toastSuccess('Session deleted');
            loadData();
        } catch (error) {
            toastError(error);
        }
    };

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Operational Sessions"
                description="Manage your daily trips and fleet availability"
                actions={
                    <OceanButton
                        icon={Plus}
                        onClick={() => navigate('/app/sessions/new')}
                    >
                        Schedule Session
                    </OceanButton>
                }
            />

            {/* Results Grid - Card based for all sizes */}
            {sessions.length > 0 && (
                <div className="grid grid-cols-1 gap-4">
                    {sessions.map((session) => (
                        <OceanCard key={session.id} className="p-4 md:p-5 hover:border-primary/30 transition-all group overflow-hidden" interactive>
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                {/* Left: Session Info */}
                                <div className="flex-1 min-w-0 flex items-start gap-4">
                                    <div className="size-12 rounded-2xl bg-white/5 border border-white/10 flex flex-col items-center justify-center shrink-0 group-hover:border-primary/40 group-hover:bg-primary/20 transition-all text-primary">
                                        {session.session_type === 'dive_trip' ? <Ship className="size-6" /> : <CalendarIcon className="size-6" />}
                                    </div>
                                    <div className="space-y-1.5 min-w-0">
                                        <div className="flex items-center gap-3">
                                            <h3 className="font-bold text-white tracking-tight text-lg group-hover:text-primary transition-colors">
                                                {session.title}
                                            </h3>
                                            <OceanBadge variant={session.status === 'scheduled' ? 'primary' : 'secondary'} size="sm" className="capitalize">
                                                {session.status}
                                            </OceanBadge>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[10px] font-bold uppercase tracking-widest text-white/30">
                                            <span className="flex items-center gap-2"><CalendarIcon className="size-3.5 text-primary/60" /> {format(new Date(session.starts_at), 'EEEE, MMM d, yyyy')}</span>
                                            <span className="flex items-center gap-2"><Clock className="size-3.5 text-primary/60" /> {format(new Date(session.starts_at), 'HH:mm')} - {format(new Date(session.ends_at), 'HH:mm')}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Utilization & Action */}
                                <div className="flex items-center justify-between md:flex-row md:items-center gap-6 pt-4 md:pt-0 border-t md:border-t-0 border-white/5">
                                    <div className="space-y-2.5 w-40">
                                        <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-white/40">
                                            <span>Utilization</span>
                                            <span className={session.capacity_reserved >= session.capacity_total ? 'text-red-400 font-black' : 'text-primary font-black'}>
                                                {session.capacity_reserved} / {session.capacity_total}
                                            </span>
                                        </div>
                                        <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden border border-white/5">
                                            <div
                                                className={`h-full transition-all duration-700 rounded-full ${session.capacity_reserved >= session.capacity_total ? 'bg-red-500' : 'bg-primary shadow-[0_0_12px_rgba(0,166,215,0.4)]'}`}
                                                style={{ width: `${Math.min(100, (session.capacity_reserved / session.capacity_total) * 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                    <button
                                        onClick={(e) => handleDelete(session.id, e)}
                                        className="size-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/20 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all"
                                    >
                                        <Trash2 className="size-4" />
                                    </button>
                                </div>
                            </div>
                        </OceanCard>
                    ))}
                </div>
            )}

            {/* Empty State */}
            {sessions.length === 0 && !loading && (
                <OceanCard className="p-20 text-center border-dashed border-white/5 bg-transparent">
                    <div className="size-20 rounded-[2rem] bg-white/5 flex items-center justify-center mx-auto mb-6">
                        <CalendarIcon className="size-10 text-white/10" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">System Ready</h3>
                    <p className="text-sm text-white/30 mb-10 max-w-sm mx-auto leading-relaxed">
                        No sessions are currently scheduled. Build your daily availability to start accepting bookings.
                    </p>
                    <OceanButton
                        className="h-14 px-10 rounded-2xl text-base font-bold"
                        onClick={() => navigate('/app/sessions/new')}
                    >
                        Schedule First Session
                    </OceanButton>
                </OceanCard>
            )}

            {loading && (
                <div className="py-24 text-center">
                    <div className="relative inline-block">
                        <div className="size-12 rounded-full border-2 border-primary/10 animate-ping absolute inset-0" />
                        <RefreshCw className="size-12 animate-spin text-primary relative z-10 opacity-60" />
                    </div>
                    <p className="text-sm text-white/30 mt-6 font-bold uppercase tracking-widest">Hydrating data...</p>
                </div>
            )}
        </div>
    );
}
