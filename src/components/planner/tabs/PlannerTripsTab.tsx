import { useNavigate } from 'react-router-dom';
import { Ship, Calendar as CalendarIcon, ChevronRight } from 'lucide-react';
import { OceanCard, OceanBadge } from '../../ocean';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import { cn } from '../../../lib/utils/cn';

interface Props {
    date: Date;
    view: 'day' | 'week';
    trips: any[];
    loading: boolean;
}

export function PlannerTripsTab({ date, view, trips, loading }: Props) {
    const navigate = useNavigate();

    if (view === 'day') {
        return (
            <div className="space-y-6">
                {trips.length === 0 && !loading && (
                    <div className="text-center py-20 px-6 border-2 border-dashed border-white/5 rounded-[2rem]">
                        <CalendarIcon className="size-12 text-white/10 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-white/30">Quiet Day</h3>
                        <p className="text-sm text-white/20">No scheduled operations for this date.</p>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {trips.map(trip => (
                        <OceanCard
                            key={trip.id}
                            className="p-5 hover:border-primary/40 cursor-pointer transition-all group overflow-hidden relative flex flex-col justify-between"
                            onClick={() => navigate(`/app/trips/${trip.id}`)}
                        >
                            <div className="space-y-4">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-3">
                                        <div className="h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex flex-col items-center justify-center font-black group-hover:border-primary/30 transition-colors">
                                            <span className="text-[10px] text-primary/60 uppercase">{format(new Date(trip.starts_at), 'aa')}</span>
                                            <span className="text-sm text-white">{format(new Date(trip.starts_at), 'HH:mm')}</span>
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-white group-hover:text-primary transition-colors truncate max-w-[180px]">{trip.title}</h3>
                                            <div className="flex items-center gap-1.5 text-[10px] text-white/40 font-bold uppercase tracking-tight">
                                                <Ship className="size-3" /> {trip.boat?.name || 'Land Based'}
                                            </div>
                                        </div>
                                    </div>
                                    <OceanBadge variant={trip.status === 'planned' ? 'secondary' : 'primary'} className="capitalize h-5 text-[9px] font-black">
                                        {trip.status.replace('_', ' ')}
                                    </OceanBadge>
                                </div>

                                <div className="space-y-2 bg-white/5 p-3 rounded-xl border border-white/5">
                                    <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest">
                                        <span className="text-white/20">Fleet Capacity</span>
                                        <span className={cn(
                                            "font-mono",
                                            trip.capacity_reserved >= trip.capacity_total ? 'text-red-400' : 'text-emerald-400'
                                        )}>{trip.capacity_reserved} / {trip.capacity_total}</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden">
                                        <div
                                            className={cn(
                                                "h-full rounded-full transition-all duration-500",
                                                trip.capacity_reserved >= trip.capacity_total ? 'bg-red-500' : 'bg-primary shadow-[0_0_10px_rgba(0,166,215,0.4)]'
                                            )}
                                            style={{ width: `${Math.min((trip.capacity_reserved / (trip.capacity_total || 1)) * 100, 100)}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                                <div className="text-[10px] text-white/20 uppercase font-black tracking-widest">{trip.trip_type.replace(/_/g, ' ')}</div>
                                <div className="text-primary group-hover:translate-x-1 transition-transform">
                                    <ChevronRight className="size-4" />
                                </div>
                            </div>
                        </OceanCard>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {Array.from({ length: 7 }).map((_, idx) => {
                const dayDate = addDays(startOfWeek(date, { weekStartsOn: 1 }), idx);
                const dayTrips = trips.filter(t => isSameDay(new Date(t.starts_at), dayDate));
                const isToday = isSameDay(dayDate, new Date());

                return (
                    <div key={idx} className={cn(
                        "rounded-2xl border transition-all flex flex-col min-h-[160px] relative overflow-hidden",
                        isToday ? 'bg-primary/5 border-primary/20 shadow-[0_0_20px_rgba(0,166,215,0.05)]' : 'bg-white/5 border-white/10'
                    )}>
                        <div className={cn(
                            "p-3 text-center border-b font-black uppercase tracking-widest text-[10px]",
                            isToday ? 'bg-primary/10 text-primary border-primary/10' : 'bg-white/5 text-white/30 border-white/5'
                        )}>
                            {format(dayDate, 'EEE d MMM')}
                        </div>
                        <div className="p-2 space-y-2 flex-1 overflow-y-auto scrollbar-none">
                            {dayTrips.map(trip => (
                                <div
                                    key={trip.id}
                                    onClick={() => navigate(`/app/trips/${trip.id}`)}
                                    className="p-2.5 rounded-xl bg-white/5 border border-white/5 hover:border-primary/40 hover:bg-primary/5 cursor-pointer transition-all group"
                                >
                                    <div className="font-bold text-white text-[11px] truncate leading-tight group-hover:text-primary mb-1">{trip.title}</div>
                                    <div className="flex justify-between items-center text-[10px] font-mono text-white/30">
                                        <span>{format(new Date(trip.starts_at), 'HH:mm')}</span>
                                        <span className={trip.capacity_reserved >= trip.capacity_total ? 'text-red-400' : 'text-emerald-400'}>{trip.capacity_reserved}/{trip.capacity_total}</span>
                                    </div>
                                </div>
                            ))}
                            {dayTrips.length === 0 && (
                                <div className="h-full flex items-center justify-center py-10 opacity-10">
                                    <CalendarIcon className="size-6" />
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
