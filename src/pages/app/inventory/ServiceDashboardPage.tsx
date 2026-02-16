
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase/client';
import { inventoryApi } from '../../../lib/api/inventory';
import { OceanButton, OceanCard, OceanBadge } from '../../../components/ocean';
import { Wrench, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import type { RentalItem, RentalStatus } from '../../../types/inventory';
import { format, addDays, isBefore, isAfter } from 'date-fns';
import { useNavigate } from 'react-router-dom';

export default function ServiceDashboardPage() {
    const navigate = useNavigate();
    const [items, setItems] = useState<RentalItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            // Fetch all items to filter locally for dashboard
            // Optimization: Create specific RPC or filtered query if list grows huge
            const data = await inventoryApi.listRentals();
            setItems(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const overdue = items.filter(i => i.next_service_due && isBefore(new Date(i.next_service_due), new Date()) && i.status !== 'retired' && i.status !== 'lost');
    const upcoming = items.filter(i => i.next_service_due && isAfter(new Date(i.next_service_due), new Date()) && isBefore(new Date(i.next_service_due), addDays(new Date(), 30)) && i.status !== 'retired');
    const inService = items.filter(i => i.status === 'in_service');

    return (
        <div className="space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <OceanCard className="p-6 border-l-4 border-l-red-500 bg-red-500/5">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="text-sm font-semibold uppercase text-red-400 tracking-wider">Overdue Service</div>
                            <div className="text-3xl font-bold text-white mt-1">{overdue.length}</div>
                        </div>
                        <AlertTriangle className="text-red-500 size-6" />
                    </div>
                </OceanCard>

                <OceanCard className="p-6 border-l-4 border-l-orange-500 bg-orange-500/5">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="text-sm font-semibold uppercase text-orange-400 tracking-wider">Due Soon (30 Days)</div>
                            <div className="text-3xl font-bold text-white mt-1">{upcoming.length}</div>
                        </div>
                        <Clock className="text-orange-500 size-6" />
                    </div>
                </OceanCard>

                <OceanCard className="p-6 border-l-4 border-l-blue-500 bg-blue-500/5">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="text-sm font-semibold uppercase text-blue-400 tracking-wider">Currently In Service</div>
                            <div className="text-3xl font-bold text-white mt-1">{inService.length}</div>
                        </div>
                        <Wrench className="text-blue-500 size-6" />
                    </div>
                </OceanCard>
            </div>

            {/* Overdue List */}
            {overdue.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-red-400 flex items-center gap-2">
                        <AlertTriangle className="size-5" /> Requirements Attention
                    </h3>
                    <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-white/5 text-white/60">
                                <tr>
                                    <th className="px-4 py-3">Item</th>
                                    <th className="px-4 py-3">Serial</th>
                                    <th className="px-4 py-3">Due Date</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {overdue.map(item => (
                                    <tr key={item.id} className="border-b border-white/5 hover:bg-white/5">
                                        <td className="px-4 py-3 font-medium text-white">{item.brand} {item.model}</td>
                                        <td className="px-4 py-3 font-mono text-white/70">{item.serial_number}</td>
                                        <td className="px-4 py-3 text-red-400 font-bold">
                                            {format(new Date(item.next_service_due!), 'MMM d, yyyy')}
                                        </td>
                                        <td className="px-4 py-3 capitalize">{item.status.replace('_', ' ')}</td>
                                        <td className="px-4 py-3 text-right">
                                            <OceanButton size="sm" variant="secondary" onClick={() => navigate(`/app/inventory/rentals/${item.id}`)}>
                                                Manage
                                            </OceanButton>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* In Service List */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-blue-400 flex items-center gap-2">
                    <Wrench className="size-5" /> Currently In Service
                </h3>
                {inService.length === 0 ? (
                    <div className="p-8 text-center text-white/30 border border-dashed border-white/10 rounded-xl">Nothing currently in service.</div>
                ) : (
                    <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-white/5 text-white/60">
                                <tr>
                                    <th className="px-4 py-3">Item</th>
                                    <th className="px-4 py-3">Serial</th>
                                    <th className="px-4 py-3">Expected Return</th>
                                    <th className="px-4 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {inService.map(item => (
                                    <tr key={item.id} className="border-b border-white/5 hover:bg-white/5">
                                        <td className="px-4 py-3 font-medium text-white">{item.brand} {item.model}</td>
                                        <td className="px-4 py-3 font-mono text-white/70">{item.serial_number}</td>
                                        <td className="px-4 py-3 text-white/70">
                                            Unknown
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <OceanButton size="sm" variant="secondary" onClick={() => navigate(`/app/inventory/rentals/${item.id}`)}>
                                                Complete Service
                                            </OceanButton>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

        </div>
    );
}
