import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Ship, Users, Clock, Plus, ArrowRight } from 'lucide-react'
import { OceanButton, OceanCard, OceanBadge, OceanPageHeader } from '../../../components/ocean'
import { sessionsApi } from '../../../lib/api/bookings'
import { format, addDays, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns'
import { toastError } from '../../../components/ui/Toast'

export default function BookingsCalendarPage() {
    const navigate = useNavigate();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [sessions, setSessions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

    useEffect(() => {
        loadSessions();
    }, [currentDate]);

    const loadSessions = async () => {
        try {
            setLoading(true);
            const data = await sessionsApi.list({
                start: weekStart.toISOString(),
                end: weekEnd.toISOString()
            });
            setSessions(data);
        } catch (error) {
            toastError(error);
        } finally {
            setLoading(false);
        }
    };

    const nextWeek = () => setCurrentDate(addDays(currentDate, 7));
    const prevWeek = () => setCurrentDate(addDays(currentDate, -7));

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Calendar"
                description="Monitor upcoming sessions and occupancy"
                actions={
                    <div className="flex items-center gap-2">
                        <OceanButton variant="secondary" size="icon" onClick={prevWeek}>
                            <ChevronLeft className="size-4" />
                        </OceanButton>
                        <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm font-bold min-w-[160px] text-center">
                            {format(weekStart, 'MMM d')} - {format(weekEnd, 'MMM d, yyyy')}
                        </div>
                        <OceanButton variant="secondary" size="icon" onClick={nextWeek}>
                            <ChevronRight className="size-4" />
                        </OceanButton>
                        <OceanButton icon={Plus} onClick={() => navigate('/app/bookings/new')}>
                            New Booking
                        </OceanButton>
                    </div>
                }
            />

            <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                {days.map((day) => {
                    const daySessions = sessions.filter(s => format(new Date(s.starts_at), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd'));
                    const isToday = format(day, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');

                    return (
                        <div key={day.toISOString()} className="space-y-3">
                            {/* Day Header */}
                            <div className={`p-4 rounded-2xl border transition-all ${isToday
                                ? 'bg-primary/10 border-primary/30 shadow-[0_0_20px_rgba(0,166,215,0.1)]'
                                : 'bg-white/5 border-white/10'
                                } text-center`}>
                                <p className={`text-[10px] font-black tracking-widest ${isToday ? 'text-primary' : 'text-white/30'}`}>{format(day, 'EEE')}</p>
                                <p className={`text-xl font-bold ${isToday ? 'text-white' : 'text-white/80'}`}>{format(day, 'd')}</p>
                            </div>

                            {/* Sessions */}
                            <div className="space-y-2">
                                {daySessions.map(session => (
                                    <OceanCard
                                        key={session.id}
                                        className="p-3 bg-white/5 border-white/10 hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer group relative overflow-hidden"
                                        onClick={() => navigate('/app/sessions')}
                                    >
                                        <div className="space-y-2 relative z-10">
                                            <div className="flex flex-col gap-1">
                                                <p className="text-[11px] font-bold text-primary truncate leading-tight">{session.title}</p>
                                                <div className="flex items-center gap-1.5 text-[9px] text-white/40 font-mono">
                                                    <Clock className="size-2.5" />
                                                    {format(new Date(session.starts_at), 'HH:mm')}
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between pt-1">
                                                <div className="flex items-center gap-1.5">
                                                    <Users className="size-3 text-white/20" />
                                                    <span className={`text-[10px] font-bold ${session.capacity_reserved >= session.capacity_total ? 'text-red-400' : 'text-emerald-400'}`}>
                                                        {session.capacity_reserved}/{session.capacity_total}
                                                    </span>
                                                </div>
                                                <ArrowRight className="size-3 text-white/0 group-hover:text-primary transition-all -translate-x-2 group-hover:translate-x-0" />
                                            </div>

                                            {/* Progress mini bar */}
                                            <div className="h-0.5 w-full bg-white/10 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full ${session.capacity_reserved >= session.capacity_total ? 'bg-red-500' : 'bg-primary'}`}
                                                    style={{ width: `${Math.min(100, (session.capacity_reserved / session.capacity_total) * 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                    </OceanCard>
                                ))}

                                <button
                                    onClick={() => navigate('/app/sessions')}
                                    className="w-full py-5 rounded-2xl border-2 border-dashed border-white/5 text-white/10 hover:text-primary/40 hover:border-primary/20 hover:bg-primary/5 transition-all flex items-center justify-center group"
                                >
                                    <Plus className="size-5 group-hover:scale-110 transition-transform" />
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
