
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle } from '../ui/Dialog';
import { OceanButton } from '../ocean';
import { checkinApi } from '../../lib/api/checkin';

interface AssignGearModalProps {
    open: boolean;
    onClose: () => void;
    tripId: string;
    customerId: string;
    onAssigned: () => void;
}

export default function AssignGearModal({ open, onClose, tripId, customerId, onAssigned }: AssignGearModalProps) {
    const [manualEntry, setManualEntry] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!manualEntry) return;
        setSubmitting(true);
        try {
            await checkinApi.addResource({
                trip_id: tripId,
                customer_id: customerId,
                resource_type: 'rental_kit',
                label: manualEntry
            });
            onAssigned();
            onClose();
            setManualEntry('');
        } catch (err) {
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Assign Rental Gear</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Rental Kit # / Sizes</label>
                        <input
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-sm"
                            placeholder="e.g. BCD M #4, Reg #2"
                            value={manualEntry}
                            onChange={(e) => setManualEntry(e.target.value)}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <OceanButton variant="secondary" onClick={onClose}>Cancel</OceanButton>
                    <OceanButton onClick={handleSubmit} disabled={submitting || !manualEntry}>
                        {submitting ? 'Assigning...' : 'Assign Gear'}
                    </OceanButton>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
