
import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { OceanButton } from '../ocean';
import { Select } from '../ui/Select';
import { Users, UserPlus } from 'lucide-react';
import type { TripCheckinCustomer } from '../../types/checkin';

interface AssignBuddyModalProps {
    open: boolean;
    onClose: () => void;
    customerName: string;
    customerId: string;
    roster: TripCheckinCustomer[]; // Complete roster to pick buddy from
    onAssign: (group: string | null, buddyCustomerId: string | null) => void;
    initialGroup?: string | null;
    initialBuddyId?: string | null;
}

export default function AssignBuddyModal({
    open,
    onClose,
    customerName,
    customerId,
    roster,
    onAssign,
    initialGroup,
    initialBuddyId
}: AssignBuddyModalProps) {
    const [group, setGroup] = useState<string>(initialGroup || '');
    const [buddyId, setBuddyId] = useState<string>(initialBuddyId || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAssign(group || null, buddyId || null);
        onClose();
    };

    // Filter available buddies (exclude self)
    const availableBuddies = roster.filter(r => r.customer_id !== customerId);

    return (
        <Modal
            isOpen={open}
            onClose={onClose}
            title={`Buddy Assignment: ${customerName}`}
            description="Assign a buddy group or specific partner."
        >
            <form onSubmit={handleSubmit} className="space-y-6">

                <div className="space-y-4">
                    <Select
                        label="Buddy Group"
                        name="group"
                        value={group}
                        onChange={(e) => setGroup(e.target.value)}
                    >
                        <option value="">No Group Assigned</option>
                        <option value="G1">Group 1 (G1)</option>
                        <option value="G2">Group 2 (G2)</option>
                        <option value="G3">Group 3 (G3)</option>
                        <option value="G4">Group 4 (G4)</option>
                        <option value="Instr">Instructor / Guide</option>
                        <option value="Student">Student Group</option>
                    </Select>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-white/10" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-[#020817] px-2 text-white/50">OR / AND</span>
                        </div>
                    </div>

                    <Select
                        label="Specific Buddy Partner"
                        name="buddyId"
                        value={buddyId}
                        onChange={(e) => setBuddyId(e.target.value)}
                    >
                        <option value="">No Partner Assigned</option>
                        {availableBuddies.map(b => (
                            <option key={b.customer_id} value={b.customer_id}>
                                {b.customer?.full_name || 'Unknown'}
                                {b.buddy_group ? ` (${b.buddy_group})` : ''}
                            </option>
                        ))}
                    </Select>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                    <OceanButton variant="secondary" onClick={onClose} type="button">
                        Cancel
                    </OceanButton>
                    <OceanButton variant="primary" type="submit" icon={Users}>
                        Save Assignments
                    </OceanButton>
                </div>
            </form>
        </Modal>
    );
}
