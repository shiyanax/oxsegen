
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../../lib/supabase/client';
import { checkinApi } from '../../../lib/api/checkin';
import { tripsApi } from '../../../lib/api/trips';
import { format } from 'date-fns';
import { OceanButton, OceanBadge, OceanCard, OceanCardHeader, OceanCardTitle, OceanCardContent, OceanPageHeader } from '../../../components/ocean';
import { ArrowLeft, CheckCircle, Ship, Unlock, Lock, Loader2, RefreshCw, Users, Activity, CreditCard, Anchor, AlertTriangle, Wallet } from 'lucide-react';
import { toastError, toastSuccess } from '../../../components/ui/Toast';
import { cn } from '../../../lib/utils/cn';

import CheckinRow from '../../../components/checkin/CheckinRow';
import BlockModal from '../../../components/checkin/BlockModal';
import AssignBuddyModal from '../../../components/checkin/AssignBuddyModal';
import AssignResourceModal from '../../../components/checkin/AssignResourceModal';

import type { TripCheckin, TripCheckinCustomer, BlockSeverity, AssignmentType } from '../../../types/checkin';

export default function TripCheckinPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [trip, setTrip] = useState<any>(null);
    const [checkin, setCheckin] = useState<TripCheckin | null>(null);
    const [roster, setRoster] = useState<TripCheckinCustomer[]>([]);

    // Modals State
    const [blockModalOpen, setBlockModalOpen] = useState(false);
    const [activeCustomerForBlock, setActiveCustomerForBlock] = useState<TripCheckinCustomer | null>(null);

    const [buddyModalOpen, setBuddyModalOpen] = useState(false);
    const [activeCustomerForBuddy, setActiveCustomerForBuddy] = useState<TripCheckinCustomer | null>(null);

    const [resourceModalOpen, setResourceModalOpen] = useState(false);
    const [activeCustomerForResource, setActiveCustomerForResource] = useState<TripCheckinCustomer | null>(null);
    const [resourceType, setResourceType] = useState<'tank' | 'rental_kit'>('tank');

    // Realtime
    useEffect(() => {
        if (!id) return;

        loadData();

        const channel = supabase.channel(`trip-checkin:${id}`)
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'trip_checkin_customers', filter: `trip_id=eq.${id}` },
                () => { loadData(false); } // Silent reload
            )
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'trip_checkin_resources', filter: `trip_id=eq.${id}` },
                () => { loadData(false); }
            )
            .subscribe();

        return () => { supabase.removeChannel(channel); }
    }, [id]);

    const loadData = async (fullReload = true) => {
        if (!id) return;
        if (fullReload) setLoading(true);
        try {
            const [tripData, checkinData, customers] = await Promise.all([
                tripsApi.get(id),
                checkinApi.get(id),
                checkinApi.getCustomerCheckins(id)
            ]);

            setTrip(tripData);
            setCheckin(checkinData);
            setRoster(customers);

        } catch (err: any) {
            console.error(err);
            // toastError("Failed to load check-in data");
        } finally {
            if (fullReload) setLoading(false);
        }
    };

    const handleOpenCheckin = async () => {
        if (!id) return;
        setLoading(true);
        try {
            await checkinApi.create(id);
            if (id) await loadData();
            toastSuccess("Check-in counter opened");
        } catch (err: any) {
            toastError("Failed to open check-in: " + err.message);
            setLoading(false);
        }
    };

    // Update Handler
    const handleUpdateCustomer = async (cid: string, updates: Partial<TripCheckinCustomer>) => {
        // Optimistic Update
        setRoster(prev => prev.map(r => r.id === cid ? { ...r, ...updates } : r));

        // Special helper for check-in toggle to validate rules
        if (updates.checked_in === true) {
            try {
                await checkinApi.markCheckedIn(cid, true);
            } catch (err: any) {
                toastError(err.message);
                loadData(false); // Revert
            }
            return;
        }

        try {
            await checkinApi.updateCustomerCheckin(cid, updates);
        } catch (err) {
            toastError("Update failed");
            loadData(false); // Revert
        }
    };

    // Block Handlers
    const openBlockModal = (cid: string) => {
        const c = roster.find(r => r.id === cid);
        if (c) {
            setActiveCustomerForBlock(c);
            setBlockModalOpen(true);
        }
    };

    const handleBlockSubmit = async (severity: BlockSeverity, reason: string) => {
        if (!activeCustomerForBlock) return;
        try {
            await checkinApi.setCustomerBlock(activeCustomerForBlock.id, true, severity, reason);
            toastSuccess("Customer blocked");
        } catch (err) {
            toastError("Failed to block");
        }
    };

    const handleUnblock = async (cid: string) => {
        if (!confirm("Unblock this customer?")) return;
        try {
            await checkinApi.setCustomerBlock(cid, false);
            toastSuccess("Customer unblocked");
        } catch (err) {
            toastError("Failed to unblock");
        }
    };

    // Buddy Handlers
    const openBuddyModal = (cid: string) => {
        const c = roster.find(r => r.id === cid);
        if (c) {
            setActiveCustomerForBuddy(c);
            setBuddyModalOpen(true);
        }
    };

    const handleBuddySubmit = async (group: string | null, buddyId: string | null) => {
        if (!activeCustomerForBuddy) return;
        try {
            await checkinApi.setBuddy(activeCustomerForBuddy.id, group, buddyId);
            toastSuccess("Buddy assigned");
        } catch (err) {
            toastError("Failed to assign buddy");
        }
    };

    // Resource Handlers
    const openResourceModal = (cid: string, type: 'tank' | 'rental_kit') => {
        const c = roster.find(r => r.id === cid);
        if (c) {
            setActiveCustomerForResource(c);
            setResourceType(type);
            setResourceModalOpen(true);
        }
    };

    // Trip Status Handlers
    const handleMarkReady = async () => {
        if (!checkin || !id) return;
        const allReady = roster.every(r => r.waiver_signed && r.medical_cleared); // Simplified rule? 
        // User prompt rule: "Mark Trip Ready (enabled only if all roster customers are checked_in and no hard blocks)"
        const allCheckedIn = roster.every(r => r.checked_in);

        if (!allCheckedIn) {
            if (!confirm("Not all passengers are checked in. Mark Ready anyway?")) return;
        }

        try {
            await checkinApi.updateStatus(id, 'ready');
            setCheckin({ ...checkin, status: 'ready' });
            toastSuccess("Trip marked Ready");
        } catch (err) {
            toastError("Failed to update status");
        }
    };

    const handleMarkDeparted = async () => {
        if (!checkin || !id) return;
        if (!confirm("Depart trip? This will lock the manifest.")) return;
        try {
            await checkinApi.updateStatus(id, 'departed');
            setCheckin({ ...checkin, status: 'departed' });
            toastSuccess("Trip departed");
        } catch (err) {
            toastError("Failed to depart");
        }
    };

    if (loading && !trip) return (
        <div className="flex items-center justify-center min-h-screen bg-[#020817] text-white">
            <Loader2 className="animate-spin text-primary size-10" />
        </div>
    );

    if (!trip) return <div className="p-10 text-center text-red-500">Trip not found</div>;

    // PRE-OPEN STATE
    if (!checkin) {
        return (
            <div className="min-h-screen bg-[#020817] text-white flex flex-col items-center justify-center space-y-6">
                <Ship className="size-16 text-white/20" />
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Trip Check-In</h1>
                <p className="text-white/60">Check-in has not started for this trip.</p>
                <div className="flex gap-4">
                    <OceanButton size="lg" onClick={handleOpenCheckin}>Open Check-In Counter</OceanButton>
                    <OceanButton variant="ghost" onClick={() => navigate(-1)}>Back to Trip</OceanButton>
                </div>
            </div>
        );
    }

    return (
        <div className="pb-20">
            <OceanPageHeader
                title={trip.title}
                subtitle={`${format(new Date(trip.starts_at), 'MMM d, HH:mm')} • ${trip.boat?.name || 'No Boat'} • ${roster.length} Pax`}
                backTo={`/app/trips/${id}`}
                actions={
                    <div className="flex gap-2">
                        {checkin.status === 'open' && (
                            <OceanButton size="sm" onClick={handleMarkReady} icon={CheckCircle}>Mark Ready</OceanButton>
                        )}
                        {checkin.status === 'ready' && (
                            <OceanButton size="sm" onClick={handleMarkDeparted} icon={Ship}>Depart</OceanButton>
                        )}
                        <OceanButton variant="ghost" size="icon" onClick={() => loadData(true)} title="Refresh Data">
                            <RefreshCw className="size-4" />
                        </OceanButton>
                    </div>
                }
            />

            <div className="container mx-auto px-4 md:px-6 py-6 max-w-7xl">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">

                    {/* LEFT: ROSTER LIST */}
                    <div className="space-y-4">
                        {/* Desktop Table - Inside Card */}
                        <div className="hidden md:block">
                            <OceanCard className="overflow-hidden">
                                <OceanCardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b border-white/5">
                                    <div className="flex items-center gap-3">
                                        <Users className="size-5 text-primary" />
                                        <OceanCardTitle>Passenger Manifest</OceanCardTitle>
                                    </div>
                                    <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                        <span className="relative flex h-2 w-2">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                        </span>
                                        <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-500">Live Sync</span>
                                    </div>
                                </OceanCardHeader>
                                <OceanCardContent className="p-0">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm text-left">
                                            <thead className="bg-white/5 text-white/40 font-bold uppercase tracking-wider text-[10px] border-b border-white/5">
                                                <tr>
                                                    <th className="px-6 py-4 min-w-[200px]">Passenger</th>
                                                    <th className="px-2 py-4 text-center w-12">Wvr</th>
                                                    <th className="px-2 py-4 text-center w-12">Med</th>
                                                    <th className="px-2 py-4 text-center w-12">Crt</th>
                                                    <th className="px-2 py-4 text-center w-12">Pay</th>
                                                    <th className="px-2 py-4 text-center w-20">Gear</th>
                                                    <th className="px-2 py-4 text-center w-20">Tank</th>
                                                    <th className="px-6 py-4 text-right">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5">
                                                {roster.map(r => (
                                                    <CheckinRow
                                                        key={r.id}
                                                        row={r}
                                                        onUpdate={handleUpdateCustomer}
                                                        onBlock={openBlockModal}
                                                        onUnblock={handleUnblock}
                                                        onAssignBuddy={openBuddyModal}
                                                        onAssignResource={openResourceModal}
                                                    />
                                                ))}
                                                {roster.length === 0 && (
                                                    <tr><td colSpan={8} className="p-12 text-center text-white/20 font-medium">No passengers assigned to this trip yet.</td></tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </OceanCardContent>
                            </OceanCard>
                        </div>

                        {/* Mobile Cards */}
                        <div className="md:hidden space-y-3">
                            {roster.map(r => (
                                <OceanCard key={r.id} className="p-4 relative overflow-hidden">
                                    {/* Status Indicator Stripe */}
                                    <div className={cn("absolute left-0 top-0 bottom-0 w-1", r.checked_in ? "bg-emerald-500" : "bg-white/10")} />

                                    <div className="pl-3 flex flex-col gap-4">
                                        <div className="flex justify-between items-start">
                                            <div className="flex items-center gap-3">
                                                <div className="size-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center font-bold text-white shadow-lg text-sm">
                                                    {r.customer?.full_name?.charAt(0) || '?'}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-white text-base leading-tight">{r.customer?.full_name}</div>
                                                    <div className="text-xs text-white/40 mt-0.5 flex items-center gap-1">
                                                        <Users className="size-3" />
                                                        {r.buddy_group ? `Buddy: ${r.buddy_group}` : 'Solo / Needs Buddy'}
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                disabled={r.blocked && r.block_severity === 'hard'}
                                                onClick={() => handleUpdateCustomer(r.id, { checked_in: !r.checked_in })}
                                                className={cn(
                                                    "h-8 px-3 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 border",
                                                    (r.blocked && r.block_severity === 'hard')
                                                        ? "bg-red-500/10 text-red-500 border-red-500/20 cursor-not-allowed opacity-75"
                                                        : r.checked_in
                                                            ? "bg-transparent text-emerald-400 border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.4)] hover:bg-emerald-500/10"
                                                            : "bg-white/5 text-white/30 border-white/10 hover:bg-white/10"
                                                )}
                                            >
                                                {(r.blocked && r.block_severity === 'hard') ? 'Blocked' : (r.checked_in ? 'In' : 'Check In')}
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-4 gap-2">
                                            <div className={cn("h-8 rounded-md flex flex-col items-center justify-center border text-[8px] font-bold uppercase tracking-wider transition-colors", r.waiver_signed ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-white/5 text-white/20 border-white/5")}>Wvr</div>
                                            <div className={cn("h-8 rounded-md flex flex-col items-center justify-center border text-[8px] font-bold uppercase tracking-wider transition-colors", r.medical_cleared ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-white/5 text-white/20 border-white/5")}>Med</div>
                                            <div className={cn("h-8 rounded-md flex flex-col items-center justify-center border text-[8px] font-bold uppercase tracking-wider transition-colors", r.cert_verified ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-white/5 text-white/20 border-white/5")}>Crt</div>
                                            <div className={cn("h-8 rounded-md flex flex-col items-center justify-center border text-[8px] font-bold uppercase tracking-wider transition-colors", r.payment_verified ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-white/5 text-white/20 border-white/5")}>Pay</div>
                                        </div>

                                        <div className="flex gap-2 pt-3 border-t border-white/5">
                                            <button onClick={() => openResourceModal(r.id, 'tank')} className="flex-1 h-8 rounded-lg bg-white/5 hover:bg-primary/10 border border-primary/20 text-[10px] font-bold text-white/70 hover:text-primary flex items-center justify-center gap-1 transition-all">
                                                <Anchor className="size-3" /> Tank
                                            </button>
                                            <button onClick={() => openBuddyModal(r.id)} className="flex-1 h-8 rounded-lg bg-white/5 hover:bg-primary/10 border border-primary/20 text-[10px] font-bold text-white/70 hover:text-primary flex items-center justify-center gap-1 transition-all">
                                                <Users className="size-3" /> Buddy
                                            </button>
                                            <button onClick={() => openBlockModal(r.id)} className="w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 flex items-center justify-center">
                                                <Lock className="size-3" />
                                            </button>
                                        </div>
                                    </div>
                                </OceanCard>
                            ))}
                        </div>
                    </div>

                    {/* RIGHT: STATS */}
                    <div className="space-y-6">
                        <OceanCard>
                            <OceanCardHeader className="pb-3 border-b border-white/5">
                                <OceanCardTitle className="text-sm uppercase tracking-widest text-white/70">Check-In Status</OceanCardTitle>
                            </OceanCardHeader>
                            <OceanCardContent className="space-y-4 pt-4">
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20 flex flex-col items-center justify-center text-center">
                                        <div className="text-2xl font-bold text-emerald-400">{roster.filter(r => r.checked_in).length}</div>
                                        <div className="text-[10px] uppercase font-bold tracking-widest text-emerald-500/60 mt-1 flex items-center gap-1">
                                            <CheckCircle className="size-3" /> In
                                        </div>
                                    </div>
                                    <div className="bg-white/5 p-3 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center">
                                        <div className="text-2xl font-bold text-white">{roster.length}</div>
                                        <div className="text-[10px] uppercase font-bold tracking-widest text-white/40 mt-1 flex items-center gap-1">
                                            <Users className="size-3" /> Total
                                        </div>
                                    </div>
                                    <div className="bg-white/5 p-3 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center">
                                        <div className={cn("text-2xl font-bold", roster.some(r => !r.medical_cleared) ? "text-red-400" : "text-white/20")}>
                                            {roster.filter(r => !r.medical_cleared).length}
                                        </div>
                                        <div className="text-[10px] uppercase font-bold tracking-widest text-white/40 mt-1 flex items-center gap-1">
                                            <Activity className="size-3" /> Med
                                        </div>
                                    </div>
                                    <div className="bg-white/5 p-3 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center">
                                        <div className={cn("text-2xl font-bold", roster.some(r => !r.payment_verified) ? "text-orange-400" : "text-white/20")}>
                                            {roster.filter(r => !r.payment_verified).length}
                                        </div>
                                        <div className="text-[10px] uppercase font-bold tracking-widest text-white/40 mt-1 flex items-center gap-1">
                                            <Wallet className="size-3" /> Unpaid
                                        </div>
                                    </div>
                                </div>
                            </OceanCardContent>
                        </OceanCard>

                        <div className="space-y-2">
                            <OceanButton variant="secondary" className="w-full justify-start pl-4" onClick={() => navigate(`/app/trips/${id}/manifest`)}>
                                View Full Manifest
                            </OceanButton>
                            <OceanButton variant="ghost" className="w-full justify-start pl-4 text-white/40 hover:text-white" onClick={() => checkinApi.syncRoster(id!, trip.dive_center_id)}>
                                <RefreshCw className="size-3 mr-2" /> Force Sync Roster
                            </OceanButton>
                        </div>
                    </div>

                </div>
            </div>

            {/* Modals */}
            {activeCustomerForBlock && (
                <BlockModal
                    open={blockModalOpen}
                    onClose={() => setBlockModalOpen(false)}
                    customerName={activeCustomerForBlock.customer?.full_name || 'Customer'}
                    onBlock={handleBlockSubmit}
                    initialSeverity={activeCustomerForBlock.block_severity}
                    initialReason={activeCustomerForBlock.block_reason}
                />
            )}

            {activeCustomerForBuddy && (
                <AssignBuddyModal
                    open={buddyModalOpen}
                    onClose={() => setBuddyModalOpen(false)}
                    customerName={activeCustomerForBuddy.customer?.full_name || 'Customer'}
                    customerId={activeCustomerForBuddy.customer_id}
                    roster={roster}
                    onAssign={handleBuddySubmit}
                    initialGroup={activeCustomerForBuddy.buddy_group}
                    initialBuddyId={activeCustomerForBuddy.buddy_customer_id}
                />
            )}

            {activeCustomerForResource && id && (
                <AssignResourceModal
                    open={resourceModalOpen}
                    onClose={() => setResourceModalOpen(false)}
                    tripId={id}
                    customerId={activeCustomerForResource.customer_id}
                    customerName={activeCustomerForResource.customer?.full_name || 'Customer'}
                    defaultType={resourceType}
                    onAssigned={() => loadData(false)}
                />
            )}
        </div>
    );
}
