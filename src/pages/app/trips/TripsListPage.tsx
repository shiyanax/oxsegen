import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Calendar, Ship, MapPin, Users, Ticket } from 'lucide-react';
import { OceanCard, OceanBadge, OceanButton, OceanPageHeader, OceanFilterTabs } from '../../../components/ocean';
import { tripsApi } from '../../../lib/api/trips';
import { toastError } from '../../../components/ui/Toast';
import { format } from 'date-fns';
import { cn } from '../../../lib/utils/cn';

export default function TripsListPage() {
    const navigate = useNavigate();
    const [trips, setTrips] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('upcoming'); // future filter

    useEffect(() => {
        loadTrips();
    }, [filter]);

    const loadTrips = async () => {
        try {
            setLoading(true);
            const data = await tripsApi.list({
                start: filter === 'upcoming' ? new Date().toISOString() : undefined
            });
            setTrips(data || []);
        } catch (error) {
            toastError(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Trips & Operations"
                description="Manage boat schedules and dive rosters"
                actions={
                    <OceanButton onClick={() => navigate('/app/trips/new')}>
                        <Plus className="mr-2 h-4 w-4" /> New Trip
                    </OceanButton>
                }
            />

            <OceanFilterTabs
                tabs={[
                    { value: 'upcoming', label: 'Upcoming' },
                    { value: 'past', label: 'Past' },
                    { value: 'all', label: 'All' }
                ]}
                activeTab={filter}
                onTabChange={setFilter}
            />

            {/* List Refined */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {trips.map(trip => (
                    <OceanCard
                        key={trip.id}
                        className="p-5 hover:border-primary/40 hover:-translate-y-1 transition-all group cursor-pointer relative overflow-hidden flex flex-col justify-between"
                        onClick={() => navigate(`/app/trips/${trip.id}`)}
                    >
                        {/* Status Overlay Dot */}
                        <div className={cn(
                            "absolute top-4 right-4 size-2 rounded-full",
                            trip.status === 'planned' ? "bg-blue-400 animate-pulse" : "bg-emerald-400"
                        )} />

                        <div className="space-y-4">
                            <div className="flex gap-4">
                                <div className="size-14 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:border-primary/40 transition-colors shadow-lg">
                                    {trip.fleet_mode === 'boat' ? <Ship className="size-7 text-primary" /> : <MapPin className="size-7 text-emerald-400" />}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h3 className="font-bold text-lg text-white group-hover:text-primary transition-colors leading-tight mb-1 truncate">
                                        {trip.title}
                                    </h3>
                                    <div className="flex items-center gap-2">
                                        <OceanBadge variant={trip.status === 'planned' ? 'secondary' : 'primary'} className="capitalize h-5 text-[10px] tracking-tight">
                                            {trip.status.replace('_', ' ')}
                                        </OceanBadge>
                                        <div className="text-[10px] font-mono text-white/30 uppercase tracking-widest">
                                            {format(new Date(trip.starts_at), 'HH:mm')} Departure
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2.5">
                                <div className="flex items-center gap-2.5 text-xs text-white/70 bg-white/5 p-2 rounded-lg border border-white/5">
                                    <Calendar className="size-3.5 text-primary" />
                                    <span className="font-medium">{format(new Date(trip.starts_at), 'EEEE, MMM do')}</span>
                                </div>
                                {trip.boat && (
                                    <div className="flex items-center gap-2.5 text-xs text-white/70 bg-white/5 p-2 rounded-lg border border-white/5 line-clamp-1">
                                        <Ship className="size-3.5 text-primary" />
                                        <span className="font-medium">{trip.boat.name}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between">
                            <div className="flex -space-x-2">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="size-6 rounded-full border border-[#0c1222] bg-white/10 flex items-center justify-center text-[8px] font-bold text-white/30">?</div>
                                ))}
                                <div className="size-6 rounded-full border border-[#0c1222] bg-primary/10 flex items-center justify-center text-[8px] font-bold text-primary">+{trip.capacity_reserved}</div>
                            </div>

                            <div className="text-right">
                                <div className="text-[10px] uppercase font-bold tracking-widest text-white/20 mb-0.5">Availability</div>
                                <div className={cn(
                                    "text-sm font-mono font-bold flex items-center gap-2",
                                    trip.capacity_reserved >= trip.capacity_total ? 'text-red-400' : 'text-emerald-400'
                                )}>
                                    <Users className="size-3.5" />
                                    {trip.capacity_reserved} / {trip.capacity_total}
                                </div>
                            </div>
                        </div>
                    </OceanCard>
                ))}

                {trips.length === 0 && !loading && (
                    <div className="text-center py-20 bg-white/5 rounded-2xl border border-white/5 border-dashed">
                        <Ship className="size-12 text-white/10 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-white/40">No trips found</h3>
                        <p className="text-sm text-white/20 mb-6">Create a trip to start operations</p>
                        <OceanButton onClick={() => navigate('/app/trips/new')}>Create First Trip</OceanButton>
                    </div>
                )}
            </div>
        </div>
    );
}
