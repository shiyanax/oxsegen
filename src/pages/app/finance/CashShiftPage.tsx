import { useState, useEffect } from 'react';
import { Lock, Unlock, ArrowRight, Save, History, Clock } from 'lucide-react';
import { OceanButton, OceanCard, OceanBadge, OceanPageHeader, OceanInput, OceanLabel } from '../../../components/ocean';
import { financeApi } from '../../../lib/api/finances';
import { toastSuccess, toastError } from '../../../components/ui/Toast';
import { format } from 'date-fns';
import { cn } from '../../../lib/utils/cn';

export default function CashShiftPage() {
    const [activeShift, setActiveShift] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [openingAmount, setOpeningAmount] = useState('');
    const [closingAmount, setClosingAmount] = useState('');

    useEffect(() => {
        loadShift();
    }, []);

    const loadShift = async () => {
        try {
            setLoading(true);
            const shift = await financeApi.getActiveShift();
            setActiveShift(shift);
        } catch (error) {
            toastError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenShift = async () => {
        try {
            const data = await financeApi.openShift(parseFloat(openingAmount));
            setActiveShift(data);
            toastSuccess("Cash drawer opened");
        } catch (error) {
            toastError(error);
        }
    };

    const handleCloseShift = async () => {
        try {
            await financeApi.closeShift(activeShift.id, parseFloat(closingAmount));
            setActiveShift(null);
            setClosingAmount('');
            setOpeningAmount('');
            toastSuccess("Cash drawer closed");
        } catch (error) {
            toastError(error);
        }
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto pb-20">
            <OceanPageHeader
                title="Cash Management"
                description="Manage daily cash drawer shifts and reconciliation"
            />

            {!activeShift ? (
                <OceanCard className="p-8 text-center border-dashed border-white/20">
                    <div className="size-20 rounded-full bg-white/5 mx-auto mb-6 flex items-center justify-center">
                        <Lock className="size-10 text-white/20" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Drawer is Locked</h2>
                    <p className="text-white/40 mb-8 max-w-sm mx-auto">
                        No active shift found. Please enter the starting cash amount to open the drawer.
                    </p>

                    <div className="max-w-xs mx-auto space-y-4">
                        <div className="text-left space-y-2">
                            <OceanLabel>Opening Balance ($)</OceanLabel>
                            <OceanInput
                                type="number"
                                placeholder="0.00"
                                value={openingAmount}
                                onChange={(e) => setOpeningAmount(e.target.value)}
                            />
                        </div>
                        <OceanButton className="w-full h-12" onClick={handleOpenShift} disabled={!openingAmount}>
                            <Unlock className="size-4 mr-2" /> Open Shift
                        </OceanButton>
                    </div>
                </OceanCard>
            ) : (
                <div className="space-y-6">
                    <OceanCard className="p-8 border-primary/20 bg-primary/5">
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-1">Active Shift</h2>
                                <p className="text-sm text-primary flex items-center gap-2">
                                    <Clock className="size-4" />
                                    Opened at {format(new Date(activeShift.opened_at), 'MMM d, HH:mm')}
                                </p>
                            </div>
                            <OceanBadge variant="primary" className="h-8 px-4 text-xs font-bold uppercase tracking-widest">
                                Status: Open
                            </OceanBadge>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                                <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Opening Cash</div>
                                <div className="text-3xl font-mono font-bold text-white">${Number(activeShift.opening_amount).toFixed(2)}</div>
                            </div>
                            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                                <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Estimated Cash in Drawer</div>
                                <div className="text-3xl font-mono font-bold text-emerald-400">$???.??</div>
                                <div className="text-[10px] text-white/40 mt-1">* Includes cash payments since open</div>
                            </div>
                        </div>

                        <div className="space-y-6 pt-6 border-t border-white/10">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <Save className="size-5 text-primary" />
                                Reconcile & Close Drawer
                            </h3>
                            <div className="max-w-xs space-y-4">
                                <div className="space-y-2">
                                    <OceanLabel>Closing Cash Amount ($)</OceanLabel>
                                    <OceanInput
                                        type="number"
                                        placeholder="Enter actual counted cash"
                                        value={closingAmount}
                                        onChange={(e) => setClosingAmount(e.target.value)}
                                    />
                                    <p className="text-[10px] text-white/30">Enter the total physical cash currently in the drawer.</p>
                                </div>
                                <OceanButton variant="secondary" className="w-full h-12 border-red-500/20 hover:bg-red-500/10 hover:text-red-400" onClick={handleCloseShift} disabled={!closingAmount}>
                                    <Lock className="size-4 mr-2" /> Close & Submit Shift
                                </OceanButton>
                            </div>
                        </div>
                    </OceanCard>

                    {/* Shift History Placeholder */}
                    <OceanCard className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                                <History className="size-4 text-white/40" />
                                Shift History (Last 5)
                            </h3>
                            <button className="text-xs text-primary font-bold hover:underline">View All</button>
                        </div>
                        <div className="space-y-3 opacity-40">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="flex justify-between items-center p-3 rounded-xl border border-white/5 bg-white/5">
                                    <div className="text-sm text-white/80">Shift #{100 - i} • Feb {14 - i}, 2026</div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <div className="text-[10px] uppercase text-white/40 font-bold">Variance</div>
                                            <div className="text-xs text-emerald-400 font-mono font-bold">$0.00</div>
                                        </div>
                                        <ArrowRight className="size-4 text-white/20" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </OceanCard>
                </div>
            )}
        </div>
    );
}
