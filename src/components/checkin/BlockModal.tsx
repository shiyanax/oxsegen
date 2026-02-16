
import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { OceanButton } from '../ocean';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { AlertTriangle, Ban } from 'lucide-react';
import type { BlockSeverity } from '../../types/checkin';

interface BlockModalProps {
    open: boolean;
    onClose: () => void;
    customerName: string;
    onBlock: (severity: BlockSeverity, reason: string) => void;
    initialSeverity?: BlockSeverity;
    initialReason?: string;
}

export default function BlockModal({
    open,
    onClose,
    customerName,
    onBlock,
    initialSeverity = 'hard',
    initialReason = ''
}: BlockModalProps) {
    const [severity, setSeverity] = useState<BlockSeverity>(initialSeverity);
    const [reason, setReason] = useState(initialReason);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onBlock(severity, reason);
        onClose();
    };

    return (
        <Modal
            isOpen={open}
            onClose={onClose}
            title={`Block ${customerName}`}
            description="Prevent this customer from checking in."
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex gap-3 text-red-500 text-sm">
                    <AlertTriangle className="size-5 shrink-0" />
                    <p>
                        Blocking will prevent check-in completion until resolved. Hard blocks completely disable the "Check In" action.
                    </p>
                </div>

                <Select
                    label="Severity"
                    name="severity"
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as BlockSeverity)}
                >
                    <option value="hard">Hard Block (Stop Check-In)</option>
                    <option value="soft">Soft Block (Warning Only)</option>
                </Select>

                <div>
                    <label className="text-sm font-medium mb-1 block">Reason</label>
                    <textarea
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-white min-h-[100px]"
                        placeholder="e.g. Medical incomplete, No Payment, Rude behavior..."
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        required
                    />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                    <OceanButton variant="secondary" onClick={onClose} type="button">
                        Cancel
                    </OceanButton>
                    <OceanButton variant="destructive" type="submit" icon={Ban}>
                        Block Customer
                    </OceanButton>
                </div>
            </form>
        </Modal>
    );
}
