
import type { TripCheckinCustomer } from '../../types/checkin';
import { OceanBadge, OceanButton } from '../ocean';
import { Check, X, Ban, Users, Anchor, AlertTriangle, ShieldCheck, DollarSign } from 'lucide-react';
import { useState } from 'react';

interface CheckinRowProps {
    row: TripCheckinCustomer;
    onUpdate: (id: string, updates: Partial<TripCheckinCustomer>) => void;
    onBlock: (id: string) => void;
    onUnblock: (id: string) => void;
    onAssignBuddy: (id: string) => void;
    onAssignResource: (id: string, type: 'tank' | 'rental_kit') => void;
}

export default function CheckinRow({
    row,
    onUpdate,
    onBlock,
    onUnblock,
    onAssignBuddy,
    onAssignResource
}: CheckinRowProps) {
    const isHardBlocked = row.blocked && row.block_severity === 'hard';
    const isSoftBlocked = row.blocked && row.block_severity === 'soft';

    const handleToggle = (field: keyof TripCheckinCustomer) => {
        if (isHardBlocked && field === 'checked_in') return; // Prevent if blocked
        onUpdate(row.id, { [field]: !row[field as any] });
    };

    const getStatusColor = (val: boolean) => val ? 'text-emerald-400' : 'text-white/20 hover:text-white/50';

    return (
        <tr className={`border-b border-white/5 hover:bg-white/5 transition-colors ${row.checked_in ? 'bg-emerald-500/5' : ''}`}>

            {/* Customer Info */}
            <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                    <div className="size-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white/70">
                        {row.customer?.full_name?.charAt(0) || '?'}
                    </div>
                    <div>
                        <div className="font-medium text-white">{row.customer?.full_name || 'Unknown'}</div>
                        <div className="flex items-center gap-2 mt-1">
                            {row.customer?.customer_flags?.some(f => f.medical_pending) && (
                                <OceanBadge variant="destructive" size="sm">Medical Pending</OceanBadge>
                            )}
                            {row.customer?.customer_flags?.some(f => f.cert_missing) && (
                                <OceanBadge variant="secondary" size="sm">Cert Missing</OceanBadge>
                            )}
                            {row.buddy_group && (
                                <OceanBadge variant="primary" size="sm" className="bg-primary/20 text-primary-foreground border-primary/20">
                                    {row.buddy_group}
                                </OceanBadge>
                            )}
                            {row.blocked && (
                                <OceanBadge variant="destructive" size="sm" className="flex items-center gap-1">
                                    <Ban className="size-3" />
                                    {row.block_severity.toUpperCase()}
                                </OceanBadge>
                            )}
                        </div>
                    </div>
                </div>
            </td>

            {/* Checklist Toggles */}
            <td className="text-center">
                <button onClick={() => handleToggle('waiver_signed')} className={`transition-colors ${getStatusColor(row.waiver_signed)}`}>
                    <ShieldCheck className="size-5 mx-auto" strokeWidth={row.waiver_signed ? 2.5 : 1.5} />
                </button>
            </td>
            <td className="text-center">
                <button onClick={() => handleToggle('medical_cleared')} className={`transition-colors ${getStatusColor(row.medical_cleared)}`}>
                    <AlertTriangle className="size-5 mx-auto" strokeWidth={row.medical_cleared ? 2.5 : 1.5} />
                </button>
            </td>
            <td className="text-center">
                <button onClick={() => handleToggle('cert_verified')} className={`transition-colors ${getStatusColor(row.cert_verified)}`}>
                    <Anchor className="size-5 mx-auto" strokeWidth={row.cert_verified ? 2.5 : 1.5} />
                </button>
            </td>
            <td className="text-center">
                <button onClick={() => handleToggle('payment_verified')} className={`transition-colors ${getStatusColor(row.payment_verified)}`}>
                    <DollarSign className="size-5 mx-auto" strokeWidth={row.payment_verified ? 2.5 : 1.5} />
                </button>
            </td>

            {/* Assignments */}
            <td className="text-center">
                <button
                    onClick={() => onAssignResource(row.id, 'rental_kit')}
                    className={`text-xs px-2 py-1 rounded transition-colors ${row.gear_assigned ? 'text-primary' : 'text-white/40 hover:text-white'}`}
                >
                    {row.gear_assigned ? 'Assigned' : 'Add'}
                </button>
            </td>
            <td className="text-center">
                <button
                    onClick={() => onAssignResource(row.id, 'tank')}
                    className={`text-xs px-2 py-1 rounded transition-colors ${row.tank_assigned ? 'text-primary' : 'text-white/40 hover:text-white'}`}
                >
                    {row.tank_assigned ? 'Assigned' : 'Add'}
                </button>
            </td>

            {/* Actions / Status */}
            <td className="px-4 py-3 text-right">
                <div className="flex items-center justify-end gap-2">
                    {/* Block/Unblock */}
                    {row.blocked ? (
                        <OceanButton variant="destructive" size="icon" className="size-8" onClick={() => onUnblock(row.id)} title={`Blocked: ${row.block_reason}`}>
                            <Ban className="size-4" />
                        </OceanButton>
                    ) : (
                        <OceanButton variant="ghost" size="icon" className="size-8 text-white/20 hover:text-red-400" onClick={() => onBlock(row.id)} title="Block Customer">
                            <Ban className="size-4" />
                        </OceanButton>
                    )}

                    {/* Buddy */}
                    <OceanButton
                        variant="ghost"
                        size="icon"
                        className={`size-8 ${row.buddy_group || row.buddy_customer_id ? 'text-primary' : 'text-white/20 hover:text-primary'} ${row.checked_in && !row.buddy_group && !row.buddy_customer_id ? 'text-orange-400 animate-pulse' : ''}`}
                        onClick={() => onAssignBuddy(row.id)}
                        title={row.buddy_customer?.full_name ? `Buddy: ${row.buddy_customer.full_name}` : "Assign Buddy"}
                    >
                        <Users className="size-4" />
                    </OceanButton>

                    {/* Check In Toggle (Main) */}
                    <div className="pl-2 border-l border-white/10 ml-2">
                        <OceanButton
                            variant={row.checked_in ? 'success' : 'secondary'}
                            size="sm"
                            className={isHardBlocked ? "opacity-50 cursor-not-allowed" : ""}
                            onClick={() => !isHardBlocked && handleToggle('checked_in')}
                            disabled={isHardBlocked}
                            title={isHardBlocked ? `Blocked: ${row.block_reason}` : (row.checked_in ? "Currently Checked In" : "Click to Check In")}
                        >
                            {row.checked_in ? <Check className="size-4 mr-1" /> : null}
                            {row.checked_in ? 'Ready' : 'Check In'}
                        </OceanButton>
                    </div>
                </div>
            </td>
        </tr>
    );
}
