
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Ship, MapPin, Calendar, Clock, Plus, Trash2 } from 'lucide-react';
import { OceanButton, OceanCard } from '../../../components/ocean';
import { OceanPageHeader } from '../../../components/ocean/OceanPageHeader';
import { tripsApi } from '../../../lib/api/trips';
import { supabase } from '../../../lib/supabase/client';
import { toastError, toastSuccess } from '../../../components/ui/Toast';

export default function TripCreatePage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    // Data
    const [fleet, setFleet] = useState<any[]>([]);
    const [diveSites, setDiveSites] = useState<any[]>([]);

    // Form
    const [title, setTitle] = useState('');
    const [type, setType] = useState('boat_dive');
    const [startsAt, setStartsAt] = useState('');
    const [endsAt, setEndsAt] = useState('');
    const [fleetMode, setFleetMode] = useState('boat');
    const [boatId, setBoatId] = useState('');
    const [capacity, setCapacity] = useState(20);
    const [meetingPoint, setMeetingPoint] = useState('');
    const [selectedSites, setSelectedSites] = useState<string[]>([]); // Array of IDs
    const [notes, setNotes] = useState('');

    useEffect(() => {
        const load = async () => {
            const [fRes, dsRes] = await Promise.all([
                supabase.from('fleet').select('*').eq('active', true),
                supabase.from('dive_sites').select('*').eq('active', true).order('name')
            ]);
            setFleet(fRes.data || []);
            setDiveSites(dsRes.data || []);
        };
        load();
    }, []);

    // Auto-fill capacity
    useEffect(() => {
        if (fleetMode === 'boat' && boatId) {
            const b = fleet.find(f => f.id === boatId);
            if (b) setCapacity(b.capacity);
        }
    }, [boatId, fleetMode]);

    const handleCreate = async () => {
        if (!title || !startsAt || !endsAt) return toastError('Please fill required fields');
        if (fleetMode === 'boat' && !boatId) return toastError('Please select a boat');

        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();

            await tripsApi.create({
                dive_center_id: (await supabase.rpc('get_my_dive_center_id')).data,
                trip_type: type as any,
                title,
                starts_at: new Date(startsAt).toISOString(),
                ends_at: new Date(endsAt).toISOString(),
                fleet_mode: fleetMode as any,
                boat_id: fleetMode === 'boat' ? boatId : null,
                capacity_total: capacity,
                meeting_point: meetingPoint,
                notes,
                created_by: user?.id,
                dive_site_ids: selectedSites
            });

            toastSuccess('Trip created successfully');
            navigate('/app/trips');
        } catch (error) {
            toastError(error);
        } finally {
            setLoading(false);
        }
    };

    const toggleSite = (id: string) => {
        if (selectedSites.includes(id)) {
            setSelectedSites(selectedSites.filter(s => s !== id));
        } else {
            setSelectedSites([...selectedSites, id]);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <OceanPageHeader
                title="Create New Trip"
                description="Schedule a new trip and assign resources."
                onBack={() => navigate(-1)}
            />

            <OceanCard className="p-6 space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-label text-white/60">Trip Title</label>
                        <input
                            value={title} onChange={e => setTitle(e.target.value)}
                            placeholder="e.g. Morning Reef Dive"
                            className="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-primary/50"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-label text-white/60">Type</label>
                        <select
                            value={type} onChange={e => setType(e.target.value)}
                            className="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-primary/50 appearance-none bg-[#0b1221]"
                        >
                            <option value="boat_dive">Boat Dive</option>
                            <option value="shore_dive">Shore Dive</option>
                            <option value="course_open_water">Course (Open Water)</option>
                            <option value="snorkeling">Snorkeling</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                </div>

                {/* Timing */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-label text-white/60">Start Time</label>
                        <div className="relative">
                            <input
                                type="datetime-local"
                                value={startsAt} onChange={e => setStartsAt(e.target.value)}
                                className="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-primary/50 text-sm"
                            />
                            <Calendar className="absolute right-4 top-3 size-5 text-white/20 pointer-events-none" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-label text-white/60">End Time</label>
                        <div className="relative">
                            <input
                                type="datetime-local"
                                value={endsAt} onChange={e => setEndsAt(e.target.value)}
                                className="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-primary/50 text-sm"
                            />
                            <Clock className="absolute right-4 top-3 size-5 text-white/20 pointer-events-none" />
                        </div>
                    </div>
                </div>

                {/* Logistics */}
                <div className="pt-6 border-t border-white/5 space-y-6">
                    <h3 className="text-title font-semibold">Logistics</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-label text-white/60">Fleet / Transport</label>
                            <div className="flex rounded-lg bg-black/20 p-1 border border-white/5 mb-2">
                                <button type="button" onClick={() => setFleetMode('boat')} className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${fleetMode === 'boat' ? 'bg-primary/10 text-primary border border-primary/40' : 'text-white/40 hover:text-white/60'}`}>Vehicle</button>
                                <button type="button" onClick={() => setFleetMode('none')} className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${fleetMode === 'none' ? 'bg-primary/10 text-primary border border-primary/40' : 'text-white/40 hover:text-white/60'}`}>No Transport</button>
                            </div>

                            {fleetMode === 'boat' ? (
                                <select
                                    value={boatId} onChange={e => setBoatId(e.target.value)}
                                    className="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-primary/50 appearance-none bg-[#0b1221]"
                                >
                                    <option value="">Select Vehicle...</option>
                                    {fleet.map(f => (
                                        <option key={f.id} value={f.id}>{f.name} ({f.type} - {f.capacity}pax)</option>
                                    ))}
                                </select>
                            ) : (
                                <input
                                    value={meetingPoint} onChange={e => setMeetingPoint(e.target.value)}
                                    placeholder="e.g. Dive Center Jetty"
                                    className="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-primary/50"
                                />
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-label text-white/60">Capacity Total</label>
                            <input
                                type="number"
                                value={capacity} onChange={e => setCapacity(Number(e.target.value))}
                                className="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-primary/50"
                            />
                        </div>
                    </div>
                </div>

                {/* Dive Sites */}
                <div className="pt-6 border-t border-white/5 space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-title font-semibold">Planned Dive Sites</h3>
                        <span className="text-xs text-white/40">{selectedSites.length} selected</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-48 overflow-y-auto custom-scrollbar pr-2">
                        {diveSites.map(site => (
                            <button
                                key={site.id}
                                type="button"
                                onClick={() => toggleSite(site.id)}
                                className={`p-3 rounded-xl border text-left transition-all ${selectedSites.includes(site.id)
                                    ? 'bg-primary/20 border-primary text-primary'
                                    : 'bg-white/5 border-white/5 text-white/60 hover:border-white/20'
                                    }`}
                            >
                                <div className="font-medium text-sm truncate">{site.name}</div>
                                <div className="text-[10px] opacity-60 truncate">{site.atoll}</div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Notes */}
                <div className="pt-6 border-t border-white/5 space-y-2">
                    <label className="text-label text-white/60">Captain/Staff Notes</label>
                    <textarea
                        value={notes} onChange={e => setNotes(e.target.value)}
                        className="w-full h-24 bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-primary/50 text-sm"
                        placeholder="e.g. Bring extra O2 kit"
                    />
                </div>

                <div className="pt-6">
                    <OceanButton
                        onClick={handleCreate}
                        className="w-full h-12 text-lg font-bold"
                        disabled={loading}
                    >
                        {loading ? 'Creating...' : 'Create Operational Trip'}
                    </OceanButton>
                </div>
            </OceanCard>
        </div>
    );
}
