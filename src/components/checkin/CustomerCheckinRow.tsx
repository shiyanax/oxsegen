
import { Check, AlertTriangle, X, ShoppingBag, Cylinder } from 'lucide-react';
import { OceanButton, OceanBadge } from '../ocean';
import type { TripCheckinCustomer } from '../../types/checkin';

interface CheckinRowProps {
    row: TripCheckinCustomer;
    onUpdate: (id: string, updates: Partial<TripCheckinCustomer>) => void;
    onAssignGear: (customerId: string) => void;
    onAssignTank: (customerId: string) => void;
}

export default function CustomerCheckinRow({ row, onUpdate, onAssignGear, onAssignTank }: CheckinRowProps) {
    const isReady = row.waiver_signed && row.medical_cleared && row.cert_verified && row.payment_verified && row.gear_assigned && row.tank_assigned;

    // Flags
    const medicalPending = row.customer?.customer_flags?.some(f => f.medical_pending);
    const certMissing = row.customer?.customer_flags?.some(f => f.cert_missing);

    return (
        <tr className={`border-b border-white/5 hover:bg-white/5 transition-colors ${isReady ? 'bg-green-500/10' : ''}`}>
            <td className="px-4 py-3">
                <div className="font-medium text-white">{row.customer?.full_name || 'Unknown'}</div>
                {row.checkin_notes && <div className="text-xs text-white/50">{row.checkin_notes}</div>}
            </td>

            {/* WAIVER */}
            <td className="px-2 py-3 text-center">
                <button
                    onClick={() => onUpdate(row.id, { waiver_signed: !row.waiver_signed })}
                    className={`p-1.5 rounded-full transition-colors ${row.waiver_signed ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'}`}
                >
                    {row.waiver_signed ? <Check className="size-4" /> : <X className="size-4" />}
                </button>
            </td>

            {/* MEDICAL */}
            <td className="px-2 py-3 text-center relative group">
                <button
                    onClick={() => onUpdate(row.id, { medical_cleared: !row.medical_cleared })}
                    className={`p-1.5 rounded-full transition-colors ${row.medical_cleared ? 'bg-green-500/20 text-green-400' : (medicalPending ? 'bg-red-600/20 text-red-500 animate-pulse' : 'bg-white/10 text-white/40')}`}
                >
                    {row.medical_cleared ? <Check className="size-4" /> : <AlertTriangle className="size-4" />}
                </button>
                {medicalPending && !row.medical_cleared && (
                    <div className="absolute top-0 right-0 size-2 bg-red-600 rounded-full animate-ping" />
                )}
            </td>

            {/* CERT */}
            <td className="px-2 py-3 text-center">
                <button
                    onClick={() => onUpdate(row.id, { cert_verified: !row.cert_verified })}
                    className={`p-1.5 rounded-full transition-colors ${row.cert_verified ? 'bg-green-500/20 text-green-400' : (certMissing ? 'bg-orange-500/20 text-orange-400' : 'bg-white/10 text-white/40')}`}
                >
                    {row.cert_verified ? <Check className="size-4" /> : <AlertTriangle className="size-4" />}
                </button>
            </td>

            {/* PAYMENT */}
            <td className="px-2 py-3 text-center">
                <button
                    onClick={() => onUpdate(row.id, { payment_verified: !row.payment_verified })}
                    className={`p-1.5 rounded-full transition-colors ${row.payment_verified ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-white/40'}`}
                >
                    {row.payment_verified ? <Check className="size-4" /> : <span className="text-xs font-mono">$</span>}
                </button>
            </td>

            {/* GEAR */}
            <td className="px-2 py-3 text-center">
                <button
                    onClick={() => row.gear_assigned ? onUpdate(row.id, { gear_assigned: false }) : onAssignGear(row.customer_id)}
                    className={`p-1.5 rounded-full transition-colors ${row.gear_assigned ? 'bg-cyan-500/20 text-cyan-400' : 'bg-white/10 text-white/40'}`}
                >
                    <ShoppingBag className="size-4" />
                </button>
            </td>

            {/* TANK */}
            <td className="px-2 py-3 text-center">
                <button
                    onClick={() => row.tank_assigned ? onUpdate(row.id, { tank_assigned: false }) : onAssignTank(row.customer_id)}
                    className={`p-1.5 rounded-full transition-colors ${row.tank_assigned ? 'bg-cyan-500/20 text-cyan-400' : 'bg-white/10 text-white/40'}`}
                >
                    <Cylinder className="size-4" />
                </button>
            </td>

            {/* READY STATUS */}
            <td className="px-4 py-3 text-center">
                {isReady ? (
                    <OceanBadge variant="success">READY</OceanBadge>
                ) : (
                    <OceanBadge variant="secondary" className="opacity-50">WAITING</OceanBadge>
                )}
            </td>
        </tr>
    );
}
