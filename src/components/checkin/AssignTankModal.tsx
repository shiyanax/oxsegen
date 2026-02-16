
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle } from '../ui/Dialog';
import { OceanButton } from '../ocean';
import { checkinApi } from '../../lib/api/checkin';

interface AssignTankModalProps {
    open: boolean;
    onClose: () => void;
    tripId: string;
    customerId: string;
    onAssigned: () => void;
}

export default function AssignTankModal({ open, onClose, tripId, customerId, onAssigned }: AssignTankModalProps) {
    const [tankSerial, setTankSerial] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!tankSerial) return;
        setSubmitting(true);
        try {
            await checkinApi.addResource({
                trip_id: tripId,
                customer_id: customerId,
                resource_type: 'tank',
                label: tankSerial
            });
            onAssigned();
            onClose();
            setTankSerial('');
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
                    <DialogTitle>Assign Tank</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Tank Serial / Number</label>
                        <input
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-sm"
                            placeholder="e.g. AL-80 #42"
                            value={tankSerial}
                            onChange={(e) => setTankSerial(e.target.value)}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <OceanButton variant="secondary" onClick={onClose}>Cancel</OceanButton>
                    <OceanButton onClick={handleSubmit} disabled={submitting || !tankSerial}>
                        {submitting ? 'Assigning...' : 'Assign Tank'}
                    </OceanButton>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
