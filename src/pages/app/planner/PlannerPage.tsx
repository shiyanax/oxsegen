import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { LayoutGrid, ChevronLeft, ChevronRight, Ship, ShoppingBag, User, UserCheck } from 'lucide-react';
import { OceanButton, OceanPageHeader, OceanFilterTabs } from '../../../components/ocean';
import { tripsApi } from '../../../lib/api/trips';
import { format, addDays, subDays, startOfWeek, endOfWeek } from 'date-fns';
import { toastError } from '../../../components/ui/Toast';

import { PlannerTripsTab } from '../../../components/planner/tabs/PlannerTripsTab';
import { PlannerUnscheduledTab } from '../../../components/planner/tabs/PlannerUnscheduledTab';
import { PlannerRegistrationsTab } from '../../../components/planner/tabs/PlannerRegistrationsTab';
import { PlannerCheckinTab } from '../../../components/planner/tabs/PlannerCheckinTab';

export default function PlannerPage() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = searchParams.get('tab') || 'trips';

    const [date, setDate] = useState(new Date());
    const [view, setView] = useState<'day' | 'week'>('day');
    const [trips, setTrips] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (activeTab === 'trips') {
            loadTrips();
        }
    }, [date, view, activeTab]);

    const loadTrips = async () => {
        try {
            setLoading(true);
            let start = date;
            let end = date;

            if (view === 'week') {
                start = startOfWeek(date, { weekStartsOn: 1 });
                end = endOfWeek(date, { weekStartsOn: 1 });
            } else {
                start = new Date(date).setHours(0, 0, 0, 0) as any;
                start = new Date(start);
                end = new Date(date).setHours(23, 59, 59, 999) as any;
                end = new Date(end);
            }

            const data = await tripsApi.list({
                start: start.toISOString(),
                end: end.toISOString()
            });
            setTrips(data || []);
        } catch (error) {
            toastError(error);
        } finally {
            setLoading(false);
        }
    };

    const next = () => setDate(d => view === 'day' ? addDays(d, 1) : addDays(d, 7));
    const prev = () => setDate(d => view === 'day' ? subDays(d, 1) : subDays(d, 7));
    const today = () => setDate(new Date());

    const tabs = [
        { id: 'trips', label: 'Trips', icon: Ship },
        { id: 'unscheduled', label: 'Unscheduled', icon: ShoppingBag },
        { id: 'registrations', label: 'Arriving', icon: User },
        { id: 'checkin', label: 'Check-in Readiness', icon: UserCheck },
    ];

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Operations Planner"
                description="Coordinate trips, fleet, and rosters"
                actions={<OceanButton icon={LayoutGrid} onClick={() => navigate('/app/trips')}>Manifest View</OceanButton>}
            />

            <div className="flex flex-col gap-6">
                {/* Header Controls Refined */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 md:p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl">
                    <div className="flex items-center gap-1 bg-black/40 rounded-xl p-1 border border-white/5 w-full sm:w-auto justify-between">
                        <button onClick={prev} className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white/50 hover:text-white"><ChevronLeft className="size-5" /></button>
                        <div className="px-4 font-bold min-w-[140px] text-center text-sm md:text-base text-white">
                            {view === 'day' ? format(date, 'eee, MMM d') : `Week of ${format(startOfWeek(date, { weekStartsOn: 1 }), 'MMM d')}`}
                        </div>
                        <button onClick={next} className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white/50 hover:text-white"><ChevronRight className="size-5" /></button>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        {activeTab === 'trips' && (
                            <div className="flex-1 sm:flex-none flex bg-black/40 rounded-xl border border-white/5 p-1">
                                <button onClick={() => setView('day')} className={`flex-1 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all border ${view === 'day' ? 'bg-primary/10 text-primary border-primary/40 shadow-[0_0_15px_rgba(0,166,215,0.3)]' : 'text-white/40 hover:text-white/60 border-transparent'}`}>Day</button>
                                <button onClick={() => setView('week')} className={`flex-1 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all border ${view === 'week' ? 'bg-primary/10 text-primary border-primary/40 shadow-[0_0_15px_rgba(0,166,215,0.3)]' : 'text-white/40 hover:text-white/60 border-transparent'}`}>Week</button>
                            </div>
                        )}
                        <button onClick={today} className="h-10 px-4 rounded-xl bg-white/5 border border-primary/20 text-[10px] uppercase font-black tracking-widest text-primary hover:bg-primary/10 hover:border-primary/30 active:scale-95 transition-all">Today</button>
                    </div>
                </div>

                <div className="px-1 overflow-x-auto pb-2 scrollbar-none">
                    <OceanFilterTabs
                        tabs={tabs}
                        activeTab={activeTab}
                        onChange={(id) => setSearchParams({ tab: id })}
                    />
                </div>

                <div className="mt-2">
                    {activeTab === 'trips' && (
                        <PlannerTripsTab
                            date={date}
                            view={view}
                            trips={trips}
                            loading={loading}
                        />
                    )}
                    {activeTab === 'unscheduled' && <PlannerUnscheduledTab date={date} />}
                    {activeTab === 'registrations' && <PlannerRegistrationsTab date={date} />}
                    {activeTab === 'checkin' && <PlannerCheckinTab date={date} />}
                </div>
            </div>
        </div>
    );
}

