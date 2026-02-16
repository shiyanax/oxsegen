import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Calendar as CalendarIcon, Ship, MapPin, ArrowRight, ArrowLeft } from 'lucide-react'
import { OceanButton, OceanCard, OceanBadge, OceanPageHeader } from '../../../components/ocean'
import { sessionsApi } from '../../../lib/api/bookings';
import { supabase } from '../../../lib/supabase/client';
import { format, addDays, setHours, setMinutes } from 'date-fns';
import { toastSuccess, toastError } from '../../../components/ui/Toast';
import { cn } from '../../../lib/utils/cn';

export default function SessionCreatePage() {
    const navigate = useNavigate();
    const [mode, setMode] = useState<'select' | 'custom'>('select');
    const [templates, setTemplates] = useState<any[]>([]);
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Custom Form State
    const [title, setTitle] = useState('');
    const [type, setType] = useState('dive_trip');
    const [capacity, setCapacity] = useState(20);
    const [start, setStart] = useState('');
    const [end, setEnd] = useState('');

    // Logistics
    const [fleetMode, setFleetMode] = useState<'vehicle' | 'none'>('vehicle');
    const [vehicleId, setVehicleId] = useState('');
    const [location, setLocation] = useState('');

    const [staffCount, setStaffCount] = useState(2);
    const [staffNotes, setStaffNotes] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [tRes, vRes] = await Promise.all([
                supabase.from('trip_templates').select('*').eq('active', true),
                supabase.from('fleet').select('*').eq('active', true)
            ]);

            setTemplates(tRes.data || []);
            setVehicles(vRes.data || []);
            setDefaultTimes();
        } catch (error) {
            toastError(error);
        } finally {
            setLoading(false);
        }
    };

    const setDefaultTimes = () => {
        const tomorrow = addDays(new Date(), 1);
        const s = setMinutes(setHours(tomorrow, 9), 0);
        const e = setMinutes(setHours(tomorrow, 13), 0);

        const fmt = (d: Date) => format(d, "yyyy-MM-dd'T'HH:mm");
        setStart(fmt(s));
        setEnd(fmt(e));
    };

    // Auto-set capacity if vehicle is selected
    useEffect(() => {
        if (fleetMode === 'vehicle' && vehicleId) {
            const vehicle = vehicles.find(v => v.id === vehicleId);
            if (vehicle) setCapacity(vehicle.capacity);
        }
    }, [vehicleId, fleetMode, vehicles]);

    const handleCreateFromTemplate = async (template: any) => {
        try {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(9, 0, 0, 0);

            const endTime = new Date(tomorrow);
            endTime.setHours(13, 0, 0, 0);

            await sessionsApi.create({
                session_type: 'dive_trip',
                title: template.name,
                starts_at: tomorrow.toISOString(),
                ends_at: endTime.toISOString(),
                capacity_total: template.default_capacity || 20,
                vehicle_id: template.default_vehicle_id,
                trip_template_id: template.id,
                dive_center_id: (await supabase.rpc('get_my_dive_center_id')).data
            });
            toastSuccess('Session created successfully');
            navigate('/app/sessions');
        } catch (error) {
            toastError(error);
        }
    };

    const handleSubmitCustom = async () => {
        if (!title || !start || !end) return;
        if (fleetMode === 'vehicle' && !vehicleId) return toastError('Please select a vehicle');
        if (fleetMode === 'none' && !location) return toastError('Please specify a location');

        try {
            await sessionsApi.create({
                title,
                session_type: type,
                capacity_total: capacity,
                starts_at: new Date(start).toISOString(),
                ends_at: new Date(end).toISOString(),
                fleet_mode: fleetMode,
                vehicle_id: fleetMode === 'vehicle' ? vehicleId : null,
                location: fleetMode === 'none' ? location : null,
                staff_count_expected: staffCount,
                staff_notes: staffNotes || null,
                dive_center_id: (await supabase.rpc('get_my_dive_center_id')).data
            });
            toastSuccess('Custom session created');
            navigate('/app/sessions');
        } catch (error) {
            toastError(error);
        }
    };

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <OceanPageHeader
                title="Schedule Session"
                description={mode === 'select' ? "Pick a template or design for a specific operation" : "Refine operational details"}
                backTo="/app/sessions"
            />

            {mode === 'select' ? (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <OceanCard
                        className="p-6 cursor-pointer border-primary/20 bg-primary/5 hover:bg-primary/10 transition-all group overflow-hidden relative"
                        onClick={() => setMode('custom')}
                    >
                        <div className="absolute top-0 right-0 size-32 bg-primary/10 blur-3xl -mr-16 -mt-16 group-hover:bg-primary/20 transition-all"></div>
                        <div className="flex items-center justify-between relative z-10">
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors">Start from Scratch</h3>
                                <p className="text-sm text-white/50">Create a one-off custom session for unique events</p>
                            </div>
                            <div className="size-12 rounded-2xl bg-primary text-black flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
                                <Plus className="size-6" />
                            </div>
                        </div>
                    </OceanCard>

                    <div className="flex items-center gap-4 py-2">
                        <div className="h-px flex-1 bg-white/10" />
                        <span className="text-[10px] uppercase font-black tracking-[0.3em] text-white/20">Available Templates</span>
                        <div className="h-px flex-1 bg-white/10" />
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                        {templates.map(t => (
                            <OceanCard
                                key={t.id}
                                className="p-4 hover:border-primary/40 transition-all group cursor-pointer"
                                onClick={() => handleCreateFromTemplate(t)}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="size-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 group-hover:text-primary group-hover:border-primary/30 transition-all">
                                            {t.requires_transport ? <Ship className="size-5" /> : <MapPin className="size-5" />}
                                        </div>
                                        <div>
                                            <p className="font-bold text-white group-hover:text-primary transition-colors">{t.name}</p>
                                            <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-white/30">
                                                <span>{t.default_capacity || 20} PAX</span>
                                                <span className="size-1 rounded-full bg-white/10" />
                                                <span>{t.requires_transport ? 'TRANSPORT' : 'SHORE'}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <ArrowRight className="size-4 text-white/10 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                                </div>
                            </OceanCard>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                    <OceanCard className="p-6 space-y-8">
                        {/* Title & Type */}
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 ml-1">Session Title</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    placeholder="e.g., Moonlit Wreck Dive"
                                    className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl px-5 text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/30 transition-all text-lg font-bold"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 ml-1">Starts At</label>
                                    <input
                                        type="datetime-local"
                                        value={start}
                                        onChange={e => setStart(e.target.value)}
                                        className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white/80 focus:outline-none focus:border-primary/50 text-sm font-mono"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 ml-1">Ends At</label>
                                    <input
                                        type="datetime-local"
                                        value={end}
                                        onChange={e => setEnd(e.target.value)}
                                        className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white/80 focus:outline-none focus:border-primary/50 text-sm font-mono"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Logistics Section */}
                        <div className="space-y-4 bg-white/5 p-5 rounded-2xl border border-white/5 shadow-inner">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="size-1.5 bg-primary rounded-full animate-pulse" />
                                <h3 className="text-[11px] font-black uppercase tracking-widest text-primary/80">Logistical Constraints</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Fleet Strategy</label>
                                    <div className="flex rounded-xl bg-black/40 p-1 border border-white/5">
                                        <button
                                            type="button"
                                            onClick={() => setFleetMode('vehicle')}
                                            className={cn(
                                                "flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-lg transition-all border",
                                                fleetMode === 'vehicle' ? 'bg-primary/10 text-primary border-primary/40 shadow-[0_0_15px_rgba(0,166,215,0.3)]' : 'text-white/40 hover:text-white/60 border-transparent'
                                            )}
                                        >
                                            <Ship className="size-3.5" />
                                            Fleet
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFleetMode('none')}
                                            className={cn(
                                                "flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-lg transition-all border",
                                                fleetMode === 'none' ? 'bg-primary/10 text-primary border-primary/40 shadow-[0_0_15px_rgba(0,166,215,0.3)]' : 'text-white/40 hover:text-white/60 border-transparent'
                                            )}
                                        >
                                            <MapPin className="size-3.5" />
                                            Off-Grid
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Max Load (PAX)</label>
                                    <input
                                        type="number"
                                        value={capacity}
                                        onChange={e => setCapacity(Number(e.target.value))}
                                        className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-primary/50 font-mono font-bold"
                                    />
                                </div>
                            </div>

                            {fleetMode === 'vehicle' ? (
                                <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Assign Vessel</label>
                                    <select
                                        value={vehicleId}
                                        onChange={e => setVehicleId(e.target.value)}
                                        className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-primary/50 appearance-none font-bold"
                                    >
                                        <option value="" className="bg-[#0b1221]">Select vessel...</option>
                                        {vehicles.map(v => (
                                            <option key={v.id} value={v.id} className="bg-[#0b1221]">
                                                {v.name} ({v.type} • {v.capacity} pax)
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            ) : (
                                <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Base Location</label>
                                    <input
                                        type="text"
                                        value={location}
                                        onChange={e => setLocation(e.target.value)}
                                        placeholder="Meeting point or shore location"
                                        className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-primary/50"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Staffing Preview */}
                        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-white/20">Roster Requirements</h3>
                                <OceanBadge variant="secondary" className="text-[8px] h-4 bg-white/5">Preview</OceanBadge>
                            </div>

                            <div className="grid grid-cols-[1fr_2fr] gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-white/40 uppercase tracking-tight">Count</label>
                                    <input
                                        type="number"
                                        value={staffCount}
                                        onChange={e => setStaffCount(Number(e.target.value))}
                                        className="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-primary/50 font-mono"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-white/40 uppercase tracking-tight">Staff Notes</label>
                                    <input
                                        type="text"
                                        value={staffNotes}
                                        onChange={e => setStaffNotes(e.target.value)}
                                        placeholder="Specific roles needed..."
                                        className="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-primary/50"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <OceanButton
                                variant="secondary"
                                className="h-14 px-8 rounded-2xl"
                                onClick={() => setMode('select')}
                            >
                                <ArrowLeft className="size-4 mr-2" /> Change Strategy
                            </OceanButton>
                            <OceanButton
                                className="flex-1 h-14 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20"
                                onClick={handleSubmitCustom}
                                disabled={!title || !start || !end}
                            >
                                Schedule Now
                            </OceanButton>
                        </div>
                    </OceanCard>
                </div>
            )}
        </div>
    );
}
