
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, User, FileText, Ship, MapPin, Printer, Package } from 'lucide-react';
import { OceanButton, OceanCard, OceanBadge, OceanPageHeader, OceanEditButton } from '../../../components/ocean';
import { tripsApi } from '../../../lib/api/trips';
import { toastError, toastSuccess } from '../../../components/ui/Toast';
import { format } from 'date-fns';
import CustomerRoster from '../../../components/trips/CustomerRoster';
import StaffRoster from '../../../components/trips/StaffRoster';

export default function TripDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [trip, setTrip] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('roster');

    useEffect(() => {
        loadTrip();
    }, [id]);

    const loadTrip = async () => {
        try {
            setLoading(true);
            if (!id) return;
            const data = await tripsApi.get(id);
            setTrip(data);
        } catch (error) {
            toastError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateManifest = async () => {
        try {
            // Create snapshot
            const snapshot = {
                ...trip,
                generated_at: new Date().toISOString()
            };
            const manifest = await tripsApi.generateManifest(trip.id, snapshot);
            toastSuccess('Manifest generated');
            // Navigate to manifest view
            navigate(`/app/trips/${trip.id}/manifest?manifestId=${manifest.id}`);
        } catch (error) {
            toastError(error);
        }
    };

    if (loading) return <div className="p-10 text-center text-white/40">Loading trip details...</div>;
    if (!trip) return <div className="p-10 text-center text-white/40">Trip not found</div>;

    return (
        <div className="space-y-6">
            {/* Header */}
            {/* Header */}
            <OceanPageHeader
                title={trip.title}
                statusBadge={<OceanBadge variant={trip.status === 'planned' ? 'secondary' : 'primary'} className="capitalize">{trip.status}</OceanBadge>}
                subtitle={
                    <div className="flex items-center gap-4 text-sm text-white/60">
                        <span className="flex items-center gap-1.5"><Calendar className="size-4" /> {format(new Date(trip.starts_at), 'EEE, MMM d • HH:mm')}</span>
                        <span className="flex items-center gap-1.5"><Ship className="size-4" /> {trip.boat?.name || 'No Fleet'}</span>
                    </div>
                }
                backTo="/app/trips"
                actions={
                    <>
                        <OceanButton variant="secondary" icon={Printer} onClick={handleGenerateManifest}>Manifest</OceanButton>
                        <OceanButton variant="secondary" icon={Package} onClick={() => navigate(`/app/trips/${trip.id}/gear`)}>Assign Gear</OceanButton>
                        <OceanButton onClick={() => navigate(`/app/trips/${trip.id}/checkin`)}>Open Check-In</OceanButton>
                        <OceanEditButton variant="primary" label="Edit Trip" onClick={() => navigate(`/app/trips/${trip.id}/edit`)} />
                    </>
                }
            />

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <OceanCard className="p-4 flex flex-col justify-between">
                    <div className="text-xs font-bold uppercase text-white/40 mb-2">Total Pax</div>
                    <div className="text-2xl font-mono font-bold text-primary">{trip.capacity_reserved}/{trip.capacity_total}</div>
                </OceanCard>
                <OceanCard className="p-4 flex flex-col justify-between">
                    <div className="text-xs font-bold uppercase text-white/40 mb-2">Staff</div>
                    <div className="text-2xl font-mono font-bold">{trip.roster_staff?.length || 0}</div>
                </OceanCard>
                <OceanCard className="p-4 flex flex-col justify-between">
                    <div className="text-xs font-bold uppercase text-white/40 mb-2">Dive Sites</div>
                    <div className="text-2xl font-mono font-bold">{trip.dive_sites?.length || 0}</div>
                </OceanCard>
                <OceanCard className="p-4 flex flex-col justify-between">
                    <div className="text-xs font-bold uppercase text-white/40 mb-2">Manifests</div>
                    <div className="text-2xl font-mono font-bold">{trip.manifests?.length || 0}</div>
                </OceanCard>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-white/10">
                {['roster', 'overview', 'manifests'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-white/60 hover:text-white'
                            }`}
                    >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="space-y-8">
                {activeTab === 'roster' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <CustomerRoster
                            tripId={trip.id}
                            roster={trip.roster_customers || []}
                            onUpdate={loadTrip}
                        />
                        <StaffRoster
                            tripId={trip.id}
                            roster={trip.roster_staff || []}
                            onUpdate={loadTrip}
                        />
                    </div>
                )}

                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <OceanCard className="p-6 space-y-4">
                            <h3 className="text-title font-semibold">Details</h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between border-b border-white/5 pb-2">
                                    <span className="text-white/40">Type</span>
                                    <span className="capitalize">{trip.trip_type.replace(/_/g, ' ')}</span>
                                </div>
                                <div className="flex justify-between border-b border-white/5 pb-2">
                                    <span className="text-white/40">Starts</span>
                                    <span>{format(new Date(trip.starts_at), 'd MMM yyyy, HH:mm')}</span>
                                </div>
                                <div className="flex justify-between border-b border-white/5 pb-2">
                                    <span className="text-white/40">Ends</span>
                                    <span>{format(new Date(trip.ends_at), 'd MMM yyyy, HH:mm')}</span>
                                </div>
                                <div className="flex justify-between border-b border-white/5 pb-2">
                                    <span className="text-white/40">Meeting Point</span>
                                    <span>{trip.meeting_point || '-'}</span>
                                </div>
                            </div>
                        </OceanCard>

                        <OceanCard className="p-6 space-y-4">
                            <h3 className="text-title font-semibold">Planned Dive Sites</h3>
                            <div className="space-y-2">
                                {trip.dive_sites?.map((ds: any, idx: number) => (
                                    <div key={ds.id} className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10">
                                        <div className="size-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">
                                            {idx + 1}
                                        </div>
                                        <span className="font-medium">{ds.dive_site?.name}</span>
                                    </div>
                                ))}
                                {(!trip.dive_sites || trip.dive_sites.length === 0) && (
                                    <p className="text-sm text-white/40">No sites selected yet.</p>
                                )}
                            </div>
                        </OceanCard>
                    </div>
                )}

                {activeTab === 'manifests' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex items-center justify-between">
                            <h3 className="text-title font-semibold">Historical Manifests</h3>
                            <OceanButton size="sm" onClick={handleGenerateManifest}>Generate New</OceanButton>
                        </div>
                        <div className="grid gap-4">
                            {trip.manifests?.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map((m: any) => (
                                <div key={m.id} className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl">
                                    <div>
                                        <div className="font-medium text-sm">Manifest v{m.manifest_version}</div>
                                        <div className="text-xs text-white/40">Generated {format(new Date(m.created_at), 'd MMM, HH:mm')}</div>
                                    </div>
                                    <OceanButton variant="secondary" size="sm" onClick={() => navigate(`/app/trips/${trip.id}/manifest?manifestId=${m.id}`)}>
                                        View & Print
                                    </OceanButton>
                                </div>
                            ))}
                            {(!trip.manifests || trip.manifests.length === 0) && (
                                <div className="p-10 text-center text-white/20 border border-dashed border-white/10 rounded-xl">
                                    No manifests generated yet.
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
