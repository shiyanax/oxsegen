
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { inventoryApi } from '../../../lib/api/inventory';
import { OceanButton, OceanCard, OceanBadge, OceanPageHeader, OceanEditButton } from '../../../components/ocean';
import type { RentalItem, RentalAssignment, RentalServiceLog, RentalDamageLog } from '../../../types/inventory';
import { ArrowLeft, Wrench, Trash2, Edit2, ShieldAlert, History } from 'lucide-react';
import { format } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { toastSuccess, toastError } from '../../../components/ui/Toast';
import { Modal } from '../../../components/ui/Modal';
import { Input } from '../../../components/ui/Input';

export default function RentalDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [item, setItem] = useState<RentalItem | null>(null);
    const [assignments, setAssignments] = useState<RentalAssignment[]>([]);
    const [serviceLogs, setServiceLogs] = useState<RentalServiceLog[]>([]);
    const [damageLogs, setDamageLogs] = useState<RentalDamageLog[]>([]);
    const [loading, setLoading] = useState(true);

    const [editModal, setEditModal] = useState(false);
    const [serviceModal, setServiceModal] = useState(false);

    useEffect(() => {
        if (id) loadData();
    }, [id]);

    const loadData = async () => {
        if (!id) return;
        setLoading(true);
        try {
            const [i, a, s, d] = await Promise.all([
                inventoryApi.getRental(id),
                // assignments need filtering logic in API or here (API currently returns all trip assignments)
                // Assuming we update API to filter by item or we filter client-side in listAssignments for now 
                // Wait, listAssignments(tripId, customerId)... doesn't support item filter directly yet.
                // Let's rely on new fetch logic or assume API supports it. 
                // For MVP Phase 8, let's skip assignment history list or implement a fetch by item ID.
                // I'll skip assignment history list for now to keep it simple or fetch all and filter client side (slow but works for MVP)
                inventoryApi.listServiceLogs(id),
                inventoryApi.listDamageLogs(id)
            ]);
            setItem(i);
            setServiceLogs(s);
            setDamageLogs(d);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleServiceLog = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // Simplified form for MVP
            const form = e.target as any;
            await inventoryApi.logService({
                rental_item_id: id!,
                service_type: form.type.value,
                service_vendor: form.vendor.value,
                service_date: form.date.value,
                next_due_date: form.next.value,
                notes: form.notes.value
            });
            toastSuccess("Service logged");
            setServiceModal(false);
            loadData();
        } catch (err) {
            toastError("Failed to log service");
        }
    };

    if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-primary size-8" /></div>;
    if (!item) return <div className="p-20 text-center text-white/40">Item not found.</div>;

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <OceanPageHeader
                title={`${item.brand} ${item.model}`}
                subtitle={
                    <div className="flex items-center gap-3 font-mono">
                        <span>SN: {item.serial_number}</span>
                        <span>•</span>
                        <span className="capitalize">{item.category}</span>
                    </div>
                }
                onBack={() => navigate('/app/inventory/rentals')}
                actions={
                    <>
                        <OceanEditButton variant="secondary" onClick={() => setEditModal(true)} />
                        <OceanButton variant="primary" icon={Wrench} onClick={() => setServiceModal(true)}>Log Service</OceanButton>
                    </>
                }
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Main Info */}
                <OceanCard className="md:col-span-2 p-6 space-y-6">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                        <div>
                            <div className="text-xs uppercase text-white/40 mb-1">Status</div>
                            <OceanBadge variant={item.status === 'available' ? 'success' : 'secondary'} className="capitalize">{item.status.replace('_', ' ')}</OceanBadge>
                        </div>
                        <div>
                            <div className="text-xs uppercase text-white/40 mb-1">Condition</div>
                            <div className="capitalize text-white">{item.condition}</div>
                        </div>
                        <div>
                            <div className="text-xs uppercase text-white/40 mb-1">Size</div>
                            <div className="text-white">{item.size || '-'}</div>
                        </div>
                        <div>
                            <div className="text-xs uppercase text-white/40 mb-1">Next Service</div>
                            <div className={`font-semibold ${new Date(item.next_service_due!) < new Date() ? 'text-red-400' : 'text-emerald-400'}`}>
                                {item.next_service_due ? format(new Date(item.next_service_due), 'MMM d, yyyy') : '-'}
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-white/10 pt-4">
                        <h3 className="text-sm font-semibold mb-3">Service History</h3>
                        {serviceLogs.length === 0 ? (
                            <div className="text-sm text-white/30">No service history yet.</div>
                        ) : (
                            <div className="space-y-3">
                                {serviceLogs.map(log => (
                                    <div key={log.id} className="flex justify-between text-sm border-b border-white/5 pb-2 last:border-0">
                                        <div>
                                            <div className="font-medium text-white">{log.service_type}</div>
                                            <div className="text-xs text-white/50">{log.service_vendor || 'Internal'}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-white/70">{format(new Date(log.service_date), 'MMM d, yyyy')}</div>
                                            {log.service_cost && <div className="text-xs text-white/40">${log.service_cost}</div>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </OceanCard>

                {/* Sidebar Stats / Damage */}
                <div className="space-y-6">
                    <OceanCard className="p-6">
                        <h3 className="font-semibold text-red-400 flex items-center gap-2 mb-4">
                            <ShieldAlert className="size-4" /> Damage Log
                        </h3>
                        {damageLogs.length === 0 ? (
                            <div className="text-sm text-white/30">No reported damage.</div>
                        ) : (
                            <div className="space-y-3">
                                {damageLogs.map(log => (
                                    <div key={log.id} className="p-3 bg-white/5 rounded-lg border border-white/5 text-sm">
                                        <div className="flex justify-between mb-1">
                                            <span className="capitalize font-medium text-red-300">{log.damage_type}</span>
                                            <span className="text-white/40 text-xs">{format(new Date(log.created_at), 'MMM d')}</span>
                                        </div>
                                        <p className="text-white/60 text-xs leading-relaxed">{log.description}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </OceanCard>
                </div>

            </div>

            {/* Service Modal */}
            <Modal isOpen={serviceModal} onClose={() => setServiceModal(false)} title="Log Service">
                <form onSubmit={handleServiceLog} className="space-y-4">
                    <Input name="type" label="Service Type" placeholder="e.g. Annual Inspection" required />
                    <Input name="vendor" label="Vendor / Technician" placeholder="Internal or Shop Name" />
                    <div className="grid grid-cols-2 gap-4">
                        <Input name="date" label="Date Performed" type="date" required defaultValue={format(new Date(), 'yyyy-MM-dd')} />
                        <Input name="next" label="Next Due Date" type="date" required />
                    </div>
                    <Input name="notes" label="Notes" />
                    <div className="flex justify-end gap-3 pt-4">
                        <OceanButton variant="secondary" onClick={() => setServiceModal(false)}>Cancel</OceanButton>
                        <OceanButton type="submit">Save Log</OceanButton>
                    </div>
                </form>
            </Modal>

        </div>
    );
}
