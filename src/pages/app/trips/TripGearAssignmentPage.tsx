
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { inventoryApi } from '../../../lib/api/inventory';
import { tripsApi } from '../../../lib/api/trips';
import { OceanButton, OceanCard, OceanBadge, OceanPageHeader } from '../../../components/ocean';
import type { RentalItem, RentalAssignment, RentalCategory } from '../../../types/inventory';
import { ArrowLeft, Plus, Check, Trash2, ShieldAlert, Package, Camera, Monitor, Anchor } from 'lucide-react';
import { Loader2 } from 'lucide-react';
import { toastSuccess, toastError } from '../../../components/ui/Toast';
import { Modal } from '../../../components/ui/Modal';
import { Select } from '../../../components/ui/Select';
import { Input } from '../../../components/ui/Input';

export default function TripGearAssignmentPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    // State
    const [roster, setRoster] = useState<any[]>([]);
    const [assignments, setAssignments] = useState<RentalAssignment[]>([]);
    const [availableGear, setAvailableGear] = useState<RentalItem[]>([]);
    const [loading, setLoading] = useState(true);

    // Modal
    const [assignModal, setAssignModal] = useState<{ open: boolean, customerId: string | null }>({ open: false, customerId: null });
    const [selectedCategory, setSelectedCategory] = useState<RentalCategory>('bcd');
    const [selectedItem, setSelectedItem] = useState<string>('');

    useEffect(() => {
        if (id) loadData();
    }, [id]);

    const loadData = async () => {
        if (!id) return;
        setLoading(true);
        try {
            // 1. Get Roster from Trip (don't rely on check-in being open)
            const trip = await tripsApi.get(id);
            setRoster(trip.roster_customers || []);

            // 2. Get Existing Assignments for Trip
            const existing = await inventoryApi.listAssignments(id);
            setAssignments(existing);

            // 3. Get Available Gear (optimization: fetch only available)
            // But we need to filter locally since API returns allow filtering but let's just fetch all rentals for now
            // Or better: update api to allow status filter? 
            // I'll fetch all rentals and filter in memory for MVP phase 8
            const allGear = await inventoryApi.listRentals();
            setAvailableGear(allGear.filter(g => g.status === 'available'));

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id || !assignModal.customerId || !selectedItem) return;

        try {
            await inventoryApi.assignItem(id, assignModal.customerId, selectedItem);
            toastSuccess("Gear Assigned");
            setAssignModal({ open: false, customerId: null });
            loadData(); // Reload availability and lists
        } catch (err: any) {
            toastError(err.message || "Failed to assign gear");
        }
    };

    const handleReturn = async (assignmentId: string) => {
        if (!confirm("Start return process?")) return;
        // Simple return for MVP: mark 'good' condition
        // Extended: Open modal to ask condition
        try {
            await inventoryApi.returnItem(assignmentId, 'good');
            toastSuccess("Item returned");
            loadData();
        } catch (err) {
            toastError("Failed to return item");
        }
    };

    // Filter available gear based on category
    const gearOptions = availableGear.filter(g => g.category === selectedCategory);

    // Group assignments by customer for UI
    const customerAssignments = (customerId: string) => assignments.filter(a => a.customer_id === customerId);

    const getIcon = (cat: string) => {
        switch (cat) {
            case 'bcd': return <Anchor className="size-4" />;
            case 'camera': return <Camera className="size-4" />;
            case 'computer': return <Monitor className="size-4" />;
            default: return <Package className="size-4" />;
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <OceanPageHeader
                title="Gear Assignment"
                backTo={`/app/trips/${id}`}
                actions={
                    <OceanButton variant="secondary" onClick={() => loadData()}>Refresh</OceanButton>
                }
            />

            <div className="">
                {loading ? (
                    <div className="flex justify-center p-20"><Loader2 className="animate-spin text-primary size-8" /></div>
                ) : (
                    <div className="space-y-6">
                        {roster.map(pax => {
                            const myInvetory = customerAssignments(pax.customer_id);
                            return (
                                <OceanCard key={pax.id} className="p-4">
                                    <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center mb-4">
                                        <div className="flex items-center gap-4">
                                            <div className="size-10 rounded-full bg-white/10 flex items-center justify-center text-lg font-bold">
                                                {pax.customer?.full_name?.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-semibold text-lg">{pax.customer?.full_name}</div>
                                                <div className="text-xs text-white/50 bg-white/5 px-2 py-0.5 rounded-full inline-block">
                                                    {myInvetory.length} Items Assigned
                                                </div>
                                            </div>
                                        </div>
                                        <OceanButton size="sm" icon={Plus} onClick={() => setAssignModal({ open: true, customerId: pax.customer_id })}>
                                            Assign Item
                                        </OceanButton>
                                    </div>

                                    {/* Assigned Items List */}
                                    {myInvetory.length > 0 ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                            {myInvetory.map(assign => (
                                                <div key={assign.id} className={`p-3 rounded-lg border ${assign.returned_at ? 'bg-white/5 border-white/5 opacity-60' : 'bg-primary/5 border-primary/20'} flex justify-between items-center group`}>
                                                    <div>
                                                        <div className="text-sm font-medium flex items-center gap-2">
                                                            {getIcon(assign.rental_item?.category || '')}
                                                            {assign.rental_item?.brand} {assign.rental_item?.model}
                                                        </div>
                                                        <div className="text-xs text-white/50 font-mono mt-0.5">
                                                            SN: {assign.rental_item?.serial_number}
                                                        </div>
                                                    </div>

                                                    {!assign.returned_at ? (
                                                        <OceanButton
                                                            size="sm"
                                                            variant="ghost"
                                                            className="h-8 w-8 p-0 text-white/40 hover:text-emerald-400"
                                                            title="Mark Returned"
                                                            onClick={() => handleReturn(assign.id)}
                                                        >
                                                            <Check className="size-4" />
                                                        </OceanButton>
                                                    ) : (
                                                        <span className="text-xs text-emerald-500 font-medium px-2 py-1 bg-emerald-500/10 rounded">Returned</span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-sm text-white/20 p-4 border border-dashed border-white/5 rounded-lg text-center">
                                            No gear assigned.
                                        </div>
                                    )}
                                </OceanCard>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ASSIGN MODAL */}
            <Modal isOpen={assignModal.open} onClose={() => setAssignModal({ open: false, customerId: null })} title="Assign Gear">
                <form onSubmit={handleAssign} className="space-y-4">
                    <Select label="Category" value={selectedCategory} onChange={(e) => {
                        setSelectedCategory(e.target.value as any);
                        setSelectedItem(''); // Reset item select
                    }}>
                        <option value="bcd">BCD</option>
                        <option value="regulator">Regulator</option>
                        <option value="wetsuit">Wetsuit</option>
                        <option value="fins">Fins</option>
                        <option value="mask">Mask</option>
                        <option value="tank">Tank</option>
                        <option value="computer">Computer</option>
                        <option value="camera">Camera</option>
                        <option value="torch">Torch</option>
                        <option value="weight_belt">Weight Belt</option>
                        <option value="other">Other</option>
                    </Select>

                    <div>
                        <label className="text-sm font-medium mb-1 block">Select Item</label>
                        <select
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-primary/50"
                            value={selectedItem}
                            onChange={(e) => setSelectedItem(e.target.value)}
                            required
                        >
                            <option value="">-- Choose Available Item --</option>
                            {gearOptions.map(g => (
                                <option key={g.id} value={g.id}>
                                    {g.brand} {g.model} ({g.size ? g.size : '-'}) - {g.serial_number}
                                </option>
                            ))}
                        </select>
                        {gearOptions.length === 0 && (
                            <p className="text-xs text-red-400 mt-2">No available items in this category.</p>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <OceanButton variant="secondary" onClick={() => setAssignModal({ open: false, customerId: null })}>Cancel</OceanButton>
                        <OceanButton type="submit" disabled={!selectedItem}>Assign</OceanButton>
                    </div>
                </form>
            </Modal>

        </div>
    );
}
