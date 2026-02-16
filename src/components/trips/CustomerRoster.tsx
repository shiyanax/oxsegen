import { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle, XCircle, User, AlertCircle } from 'lucide-react';
import { OceanButton, OceanBadge } from '../ocean';
import { tripsApi } from '../../lib/api/trips';
import { supabase } from '../../lib/supabase/client';
import { toastError, toastSuccess } from '../../components/ui/Toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/Dialog';

interface CustomerRosterProps {
    tripId: string;
    roster: any[];
    onUpdate: () => void;
}

export default function CustomerRoster({ tripId, roster, onUpdate }: CustomerRosterProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
    const [seatQty, setSeatQty] = useState(1);
    const [adding, setAdding] = useState(false);

    // Search customers with debounce
    useEffect(() => {
        const timeoutId = setTimeout(async () => {
            if (search.length > 0) {
                setIsSearching(true);
                const { data, error } = await supabase
                    .from('customers')
                    .select('id, full_name, email')
                    .ilike('full_name', `%${search}%`)
                    .limit(5);

                if (error) {
                    console.error('Search error:', error);
                    setSearchResults([]);
                } else {
                    setSearchResults(data || []);
                }
                setIsSearching(false);
            } else {
                setSearchResults([]);
            }
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [search]);

    const handleAdd = async () => {
        if (!selectedCustomer) return;
        try {
            setAdding(true);
            await tripsApi.addCustomer({
                trip_id: tripId,
                customer_id: selectedCustomer.id,
                seat_qty: seatQty
            });
            toastSuccess('Customer added to roster');
            setIsAddOpen(false);
            setSearch('');
            setSelectedCustomer(null);
            onUpdate();
        } catch (error) {
            toastError(error);
        } finally {
            setAdding(false);
        }
    };

    const handleRemove = async (customerId: string) => {
        if (!confirm('Remove this customer from roster?')) return;
        try {
            await tripsApi.removeCustomer(tripId, customerId);
            toastSuccess('Removed');
            onUpdate();
        } catch (error) {
            toastError(error);
        }
    };

    const handleStatus = async (rosterId: string, status: string) => {
        try {
            await tripsApi.updateCustomerStatus(rosterId, status);
            onUpdate();
        } catch (error) {
            toastError(error);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">Passenger Roster ({roster.length})</h3>
                <OceanButton size="sm" icon={Plus} onClick={() => setIsAddOpen(true)}>Add Pax</OceanButton>
            </div>

            <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-white/5 text-white/40 uppercase text-xs font-bold tracking-wider">
                        <tr>
                            <th className="p-4">Customer</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Seats</th>
                            <th className="p-4">Emergency Contact</th>
                            <th className="p-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {roster.map((r: any) => (
                            <tr key={r.id} className="hover:bg-white/5 transition-colors">
                                <td className="p-4">
                                    <div className="font-medium">{r.customer?.full_name || 'Unknown'}</div>
                                    <div className="text-xs text-white/40">{r.customer?.email}</div>
                                    {r.special_notes && <div className="text-xs text-yellow-400 mt-1">Note: {r.special_notes}</div>}
                                </td>
                                <td className="p-4">
                                    <OceanBadge variant={r.status === 'checked_in' ? 'primary' : 'secondary'}>
                                        {r.status.replace('_', ' ')}
                                    </OceanBadge>
                                </td>
                                <td className="p-4 font-mono">{r.seat_qty}</td>
                                <td className="p-4 text-xs text-white/60">
                                    {r.customer?.emergency_contact_name ? (
                                        <div>
                                            <span className="font-bold text-red-300">EC: </span>
                                            {r.customer.emergency_contact_name} — {r.customer.emergency_contact_phone}
                                        </div>
                                    ) : (
                                        <span className="text-white/20">No EC info</span>
                                    )}
                                </td>
                                <td className="p-4 text-right space-x-2">
                                    {r.status !== 'checked_in' && (
                                        <button onClick={() => handleStatus(r.id, 'checked_in')} className="p-1.5 hover:bg-green-500/20 text-green-400 rounded-lg transition-colors" title="Check In">
                                            <CheckCircle className="size-4" />
                                        </button>
                                    )}
                                    {r.status === 'checked_in' && (
                                        <button onClick={() => handleStatus(r.id, 'booked')} className="p-1.5 hover:bg-white/10 text-white/40 rounded-lg transition-colors" title="Undo Check In">
                                            <XCircle className="size-4" />
                                        </button>
                                    )}
                                    <button onClick={() => handleRemove(r.customer_id)} className="p-1.5 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors" title="Remove">
                                        <Trash2 className="size-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {roster.length === 0 && (
                            <tr>
                                <td colSpan={5} className="p-8 text-center text-white/30">No passengers assigned yet.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add Modal */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Customer to Trip</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase text-white/40">Search Customer</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-3 size-4 text-white/30" />
                                <input
                                    className="w-full bg-white/5 border border-white/10 rounded-lg h-10 pl-9 pr-4 text-sm focus:outline-none focus:border-primary/50"
                                    placeholder="Name or email..."
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                />
                                {isSearching && (
                                    <div className="absolute right-3 top-3 text-xs text-white/30">Loading...</div>
                                )}
                                {/* Results */}
                                {searchResults.length > 0 && (
                                    <div className="absolute z-20 w-full bg-[#0b1221] border border-white/10 rounded-lg shadow-xl mt-1 overflow-hidden max-h-48 overflow-y-auto">
                                        {searchResults.map(c => (
                                            <button
                                                key={c.id}
                                                className="w-full text-left p-3 hover:bg-white/5 flex items-center justify-between group border-b border-white/5 last:border-0"
                                                onClick={() => {
                                                    setSelectedCustomer(c);
                                                    setSearch('');
                                                    setSearchResults([]);
                                                }}
                                            >
                                                <span className="text-sm font-medium">{c.full_name}</span>
                                                <span className="text-xs text-white/40">{c.email}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                                {search.length > 0 && !isSearching && searchResults.length === 0 && (
                                    <div className="absolute z-20 w-full bg-[#0b1221] border border-white/10 rounded-lg shadow-xl mt-1 p-3 text-xs text-white/30 text-center">
                                        No customers found.
                                    </div>
                                )}
                            </div>
                        </div>

                        {selectedCustomer && (
                            <div className="bg-primary/10 border border-primary/20 p-3 rounded-lg flex items-center gap-3">
                                <div className="size-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                                    {selectedCustomer.full_name.charAt(0)}
                                </div>
                                <div>
                                    <div className="font-bold text-sm">{selectedCustomer.full_name}</div>
                                    <div className="text-xs text-white/50">{selectedCustomer.email}</div>
                                </div>
                                <button onClick={() => setSelectedCustomer(null)} className="ml-auto text-xs text-white/40 hover:text-white">Change</button>
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase text-white/40">Seats</label>
                            <input
                                type="number"
                                min={1}
                                value={seatQty}
                                onChange={e => setSeatQty(Number(e.target.value))}
                                className="w-full bg-white/5 border border-white/10 rounded-lg h-10 px-4 text-sm focus:outline-none focus:border-primary/50"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <OceanButton variant="secondary" onClick={() => setIsAddOpen(false)}>Cancel</OceanButton>
                        <OceanButton onClick={handleAdd} disabled={!selectedCustomer || adding}>
                            {adding ? 'Adding...' : 'Add to Roster'}
                        </OceanButton>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function Search({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.3-4.3"></path>
        </svg>
    )
}

