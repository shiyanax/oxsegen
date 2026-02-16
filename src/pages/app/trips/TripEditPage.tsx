
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Calendar, Clock, Loader2 } from 'lucide-react';
import { OceanButton, OceanCard } from '../../../components/ocean';
import { OceanPageHeader } from '../../../components/ocean/OceanPageHeader'; // Explicit import
import { tripsApi } from '../../../lib/api/trips';
import { supabase } from '../../../lib/supabase/client';
import { toastError, toastSuccess } from '../../../components/ui/Toast';

export default function TripEditPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Data lists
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
    const [notes, setNotes] = useState('');
    const [selectedSites, setSelectedSites] = useState<string[]>([]); // Array of IDs

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [fRes, dsRes, tripData] = await Promise.all([
                supabase.from('fleet').select('*').eq('active', true),
                supabase.from('dive_sites').select('*').eq('active', true).order('name'),
                tripsApi.get(id!)
            ]);

            setFleet(fRes.data || []);
            setDiveSites(dsRes.data || []);

            // Populate Form
            setTitle(tripData.title);
            setType(tripData.trip_type);
            setStartsAt(new Date(tripData.starts_at).toISOString().slice(0, 16));
            setEndsAt(new Date(tripData.ends_at).toISOString().slice(0, 16));
            setFleetMode(tripData.fleet_mode);
            setBoatId(tripData.boat_id || '');
            setCapacity(tripData.capacity_total);
            setMeetingPoint(tripData.meeting_point || '');
            setNotes(tripData.notes || '');

            // Map trip_dive_sites to selectedSites (IDs)
            if (tripData.dive_sites) {
                // tripData.dive_sites structure depends on API response.
                // In get(), it maps to { dive_site: {...} } wrapper?
                // Step 813: dive_sites: t.trip_dive_sites.map(...) => { dive_site: ... }
                // So we need to check the IDs.
                const siteIds = tripData.dive_sites.map((ds: any) => ds.dive_site?.id).filter(Boolean);
                setSelectedSites(siteIds);
            }

        } catch (error) {
            toastError(error);
            navigate('/app/trips');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async () => {
        if (!title || !startsAt || !endsAt) return toastError('Please fill required fields');
        if (fleetMode === 'boat' && !boatId) return toastError('Please select a boat');

        try {
            setSaving(true);

            // 1. Update Trip Details
            await tripsApi.update(id!, {
                trip_type: type as any,
                title,
                starts_at: new Date(startsAt).toISOString(),
                ends_at: new Date(endsAt).toISOString(),
                fleet_mode: fleetMode as any,
                boat_id: fleetMode === 'boat' ? boatId : null,
                capacity_total: capacity,
                meeting_point: meetingPoint,
                notes
            });

            // 2. Update Dive Sites (Wipe and Replace)
            // Ideally should happen in API/transaction, but doing here for MVP
            // First delete existing
            await supabase.from('trip_dive_sites').delete().eq('trip_id', id);

            // Then insert new
            if (selectedSites.length > 0) {
                const currentTrip = await tripsApi.get(id!); // Re-fetch to get dive_center_id if needed, or assume cached? 
                // Actually we can just use the tripData from state if we stored it? I didn't store full trip object.
                // But we can get dive_center_id from supabase rpc or just fetch trip again.
                // Or we can blindly insert if RLS allows (it does).
                // We need dive_center_id for RLS/Constraint?
                // Let's fetch the trip ID's dive_center_id via SQL helper or just assume it works if we omit it? No RLS usually requires it.
                // But wait, `trip_dive_sites` usually inherits access via `trip_id`?
                // Let's query trip quickly to get DC ID.
                const { data: t } = await supabase.from('trips').select('dive_center_id').eq('id', id).single();

                if (t) {
                    const sites = selectedSites.map((dsId, idx) => ({
                        dive_center_id: t.dive_center_id,
                        trip_id: id,
                        dive_site_id: dsId,
                        order_no: idx + 1
                    }));
                    await supabase.from('trip_dive_sites').insert(sites);
                }
            }

            toastSuccess('Trip updated successfully');
            navigate(`/app/trips/${id}`);
        } catch (error) {
            toastError(error);
        } finally {
            setSaving(false);
        }
    };

    const toggleSite = (siteId: string) => {
        if (selectedSites.includes(siteId)) {
            setSelectedSites(selectedSites.filter(s => s !== siteId));
        } else {
            setSelectedSites([...selectedSites, siteId]);
        }
    };

    if (loading) return <div className="p-20 text-center"><Loader2 className="animate-spin mx-auto text-primary" /></div>;

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <OceanPageHeader
                title="Edit Trip"
                description="Update trip details and logistics."
                backTo={`/app/trips/${id}`}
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
                        onClick={handleUpdate}
                        className="w-full h-12 text-lg font-bold"
                        disabled={saving}
                    >
                        {saving ? 'Saving...' : 'Save Changes'}
                    </OceanButton>
                </div>
            </OceanCard>
        </div>
    );
}
