
import { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { OceanButton } from '../ocean';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Trash2, Plus, Package } from 'lucide-react';
import { checkinApi } from '../../lib/api/checkin';

import type { TripCheckinAssignment, AssignmentType } from '../../types/checkin';
import { toastError } from '../ui/Toast';

interface AssignResourceModalProps {
    open: boolean;
    onClose: () => void;
    tripId: string;
    customerId: string;
    customerName: string;
    defaultType?: AssignmentType;
    onAssigned: () => void;
}

export default function AssignResourceModal({
    open,
    onClose,
    tripId,
    customerId,
    customerName,
    defaultType = 'tank',
    onAssigned
}: AssignResourceModalProps) {
    const [assignments, setAssignments] = useState<TripCheckinAssignment[]>([]);
    const [loading, setLoading] = useState(false);

    // Form state
    const [newType, setNewType] = useState<AssignmentType>(defaultType);
    const [newLabel, setNewLabel] = useState('');
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        if (open && tripId) {
            loadAssignments();
        }
    }, [open, tripId, customerId]);

    const loadAssignments = async () => {
        try {
            setLoading(true);
            const all = await checkinApi.listAssignments(tripId);
            // Client-side filter for now since API lists all trip assignments
            // Optimization: API should allow filtering by customer_id
            const mine = all.filter(a => a.customer_id === customerId);
            setAssignments(mine);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newLabel.trim()) return;

        try {
            setAdding(true);
            await checkinApi.addAssignment(tripId, customerId, newType, newLabel);
            setNewLabel(''); // Reset label
            await loadAssignments(); // Reload list
            onAssigned(); // Notify parent to update flags
        } catch (err) {
            toastError("Failed to add assignment");
        } finally {
            setAdding(false);
        }
    };

    const handleRemove = async (id: string) => {
        try {
            await checkinApi.removeAssignment(id);
            await loadAssignments();
            onAssigned();
        } catch (err) {
            toastError("Failed to remove assignment");
        }
    };

    return (
        <Modal
            isOpen={open}
            onClose={onClose}
            title={`Assignments: ${customerName}`}
            description="Assign tanks, rental gear, or other items."
        >
            <div className="space-y-6">

                {/* LIST EXISTING */}
                <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase text-white/50 tracking-wider">Current Items</h4>
                    {loading ? (
                        <div className="text-sm text-white/30">Loading...</div>
                    ) : assignments.length === 0 ? (
                        <div className="p-3 bg-white/5 rounded-lg text-sm text-white/40 text-center border border-dashed border-white/10">
                            No items assigned yet.
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {assignments.map(a => (
                                <div key={a.id} className="flex justify-between items-center p-3 bg-white/5 border border-white/10 rounded-lg group">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-primary/10 rounded-md text-primary">
                                            <Package className="size-4" />
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-white">{a.label}</div>
                                            <div className="text-xs text-white/40 capitalize">{a.assignment_type.replace('_', ' ')}</div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleRemove(a.id)}
                                        className="text-white/20 hover:text-red-400 p-2 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 className="size-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* ADD NEW */}
                <form onSubmit={handleAdd} className="space-y-3 pt-4 border-t border-white/10">
                    <h4 className="text-xs font-semibold uppercase text-white/50 tracking-wider">Add New Item</h4>

                    <div className="grid grid-cols-[140px_1fr] gap-3">
                        <Select
                            label="Type"
                            name="type"
                            value={newType}
                            onChange={(e) => setNewType(e.target.value as AssignmentType)}
                        >
                            <option value="tank">Tank</option>
                            <option value="rental_kit">Rental Kit</option>
                            <option value="weights">Weights</option>
                            <option value="computer">Computer</option>
                            <option value="camera">Camera</option>
                            <option value="other">Other</option>
                        </Select>

                        <Input
                            label="Label / Serial #"
                            name="label"
                            placeholder="e.g. Tank 12, ScubaPro M..."
                            value={newLabel}
                            onChange={(e) => setNewLabel(e.target.value)}
                            required
                        />
                    </div>

                    <OceanButton
                        type="submit"
                        variant="primary"
                        className="w-full"
                        disabled={adding || !newLabel}
                        icon={adding ? undefined : Plus}
                    >
                        {adding ? 'Assigning...' : 'Assign Item'}
                    </OceanButton>
                </form>

            </div>
        </Modal>
    );
}
