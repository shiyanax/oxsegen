import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
    Calendar, User, CreditCard, Clock, Activity, ArrowLeft,
    MoreVertical, CheckCircle, AlertTriangle, XCircle,
    DollarSign, Package, MapPin, Ship, Trash2, Plus, Loader2,
    Link as LinkIcon, ExternalLink, ChevronRight
} from 'lucide-react'
import { format } from 'date-fns'
import { OceanButton, OceanCard, OceanBadge, OceanPageHeader, OceanFilterTabs } from '../../../components/ocean'
import { bookingsApi, sessionsApi } from '../../../lib/api/bookings'
import { supabase } from '../../../lib/supabase/client'
import type { ScheduledSession } from '../../../types/bookings'
import { toastSuccess, toastError } from '../../../components/ui/Toast'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter
} from '../../../components/ui/dialog'
import { cn } from '../../../lib/utils/cn'

export default function BookingDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [booking, setBooking] = useState<any>(null);
    const [registration, setRegistration] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [paymentAmount, setPaymentAmount] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('cash');

    // Add Item Modal State
    const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
    const [availableSessions, setAvailableSessions] = useState<ScheduledSession[]>([]);
    const [loadingSessions, setLoadingSessions] = useState(false);
    const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
    const [newItemPrice, setNewItemPrice] = useState<string>('100');
    const [activeTab, setActiveTab] = useState('items');

    useEffect(() => {
        if (id) loadBooking();
    }, [id]);

    const loadBooking = async () => {
        try {
            setLoading(true);
            const data = await bookingsApi.get(id!);
            setBooking(data);

            // Fetch linked registration if any
            const { data: reg } = await supabase
                .from('registrations')
                .select('*')
                .eq('converted_booking_id', id)
                .maybeSingle();

            setRegistration(reg);
        } catch (error) {
            toastError(error);
        } finally {
            setLoading(false);
        }
    };

    const loadAvailableSessions = async () => {
        try {
            setLoadingSessions(true);
            const today = new Date().toISOString();
            const data = await sessionsApi.list({ start: today });
            setAvailableSessions(data);
        } catch (error) {
            toastError(error);
        } finally {
            setLoadingSessions(false);
        }
    };

    useEffect(() => {
        if (isAddItemModalOpen) {
            loadAvailableSessions();
        }
    }, [isAddItemModalOpen]);

    const handleUpdateStatus = async (status: string) => {
        try {
            await bookingsApi.updateStatus(booking.id, status as any);
            toastSuccess(`Status updated to ${status}`);
            loadBooking();
        } catch (error) {
            toastError(error);
        }
    };

    const handleAddPayment = async () => {
        try {
            if (!paymentAmount || isNaN(Number(paymentAmount))) return;
            await bookingsApi.addPayment({
                booking_id: booking.id,
                amount: Number(paymentAmount),
                method: paymentMethod as any,
                paid_at: new Date().toISOString(),
                dive_center_id: booking.dive_center_id
            });
            toastSuccess('Payment recorded');
            setIsPaymentModalOpen(false);
            setPaymentAmount('');
            loadBooking();
        } catch (error) {
            toastError(error);
        }
    };

    const handleAddItemToSession = async () => {
        if (!selectedSessionId || !booking) return;

        const session = availableSessions.find(s => s.id === selectedSessionId);
        if (!session) return;

        try {
            await bookingsApi.addItemToSession({
                booking_id: booking.id,
                session_id: session.id,
                qty: 1,
                title: session.title,
                unit_price: Number(newItemPrice) || 0,
                item_type: 'dive',
                meta: { session_date: session.starts_at }
            });

            toastSuccess('Item added to booking');
            setIsAddItemModalOpen(false);
            setSelectedSessionId(null);
            loadBooking();
        } catch (error) {
            toastError(error);
        }
    };

    const handleRemoveItem = async (itemId: string) => {
        if (!confirm('Remove this item and restore capacity?')) return;
        try {
            await bookingsApi.removeItem(itemId);
            toastSuccess('Item removed');
            loadBooking();
        } catch (error) {
            toastError(error);
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center p-20 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-white/40 animate-pulse">Scanning deep sea logs...</p>
        </div>
    );
    if (!booking) return <div className="p-20 text-center text-white/40">Booking not found.</div>;

    const statusColors: any = {
        inquiry: 'secondary',
        reserved: 'primary',
        confirmed: 'primary',
        checked_in: 'primary',
        completed: 'secondary',
        cancelled: 'secondary',
        no_show: 'secondary'
    };

    const progressSteps = [
        { id: 'inquiry', label: 'Inquiry' },
        { id: 'confirmed', label: 'Confirmed' },
        { id: 'checked_in', label: 'In-Dive' },
        { id: 'completed', label: 'Done' }
    ];

    const currentStepIndex = progressSteps.findIndex(s =>
        (booking.status === 'reserved' ? 'confirmed' : booking.status) === s.id
    );

    return (
        <div className="space-y-6 md:space-y-8">
            <OceanPageHeader
                title={booking.booking_no}
                statusBadge={
                    <OceanBadge variant={statusColors[booking.status]} size="sm" className="capitalize">
                        {booking.status.replace('_', ' ')}
                    </OceanBadge>
                }
                subtitle={`Created on ${format(new Date(booking.created_at), 'PPP')}`}
                backTo="/app/bookings"
                actions={
                    <>
                        {booking.status === 'inquiry' && <OceanButton icon={CheckCircle} onClick={() => handleUpdateStatus('reserved')}>Reserve</OceanButton>}
                        {['reserved', 'inquiry'].includes(booking.status) && <OceanButton icon={CheckCircle} onClick={() => handleUpdateStatus('confirmed')}>Confirm</OceanButton>}
                        {booking.status === 'confirmed' && <OceanButton icon={User} onClick={() => handleUpdateStatus('checked_in')}>Check In</OceanButton>}
                        {booking.status === 'checked_in' && <OceanButton icon={CheckCircle} onClick={() => handleUpdateStatus('completed')}>Complete</OceanButton>}
                        {!['cancelled', 'completed'].includes(booking.status) && (
                            <OceanButton variant="destructive" icon={XCircle} onClick={() => handleUpdateStatus('cancelled')}>
                                Cancel
                            </OceanButton>
                        )}
                    </>
                }
            />

            {/* Progress Tracker */}
            <OceanCard className="p-6 md:p-8">
                <div className="relative">
                    <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/5 -translate-y-1/2" />
                    <div
                        className="absolute top-1/2 left-0 h-0.5 bg-primary -translate-y-1/2 transition-all duration-700 shadow-[0_0_10px_rgba(0,166,215,0.8)]"
                        style={{ width: `${(currentStepIndex / (progressSteps.length - 1)) * 100}%` }}
                    />
                    <div className="relative flex justify-between items-center">
                        {progressSteps.map((step, idx) => {
                            const isCompleted = idx <= currentStepIndex;
                            const isCurrent = idx === currentStepIndex;
                            return (
                                <div key={step.id} className="flex flex-col items-center">
                                    <div className={cn(
                                        "size-8 md:size-10 rounded-full border-2 flex items-center justify-center transition-all z-10",
                                        isCompleted ? "bg-primary border-primary shadow-[0_0_15px_rgba(0,166,215,0.4)]" : "bg-[#0b1221] border-white/10",
                                        isCurrent && "animate-pulse"
                                    )}>
                                        {isCompleted ? <CheckCircle className="size-4 md:size-5 text-white" /> : <div className="size-2 bg-white/10 rounded-full" />}
                                    </div>
                                    <p className={cn(
                                        "text-[9px] md:text-xs font-black uppercase tracking-widest mt-3",
                                        isCompleted ? "text-primary" : "text-white/20"
                                    )}>{step.label}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </OceanCard>

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-6 md:gap-8">
                <div className="space-y-6 md:space-y-8">
                    {/* Summary Tiles */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                        <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 shadow-[0_0_20px_rgba(0,166,215,0.05)]">
                            <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest mb-2">Total</p>
                            <p className="text-lg md:text-xl font-mono font-bold text-white">{booking.currency} {booking.total.toLocaleString()}</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl">
                            <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Paid</p>
                            <p className="text-lg md:text-xl font-mono font-bold text-emerald-400">{booking.currency} {booking.deposit_paid.toLocaleString()}</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl">
                            <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Remaining</p>
                            <p className="text-lg md:text-xl font-mono font-bold text-red-500">{booking.currency} {booking.balance_due.toLocaleString()}</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl">
                            <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Items</p>
                            <p className="text-lg md:text-xl font-bold text-white">{booking.items.length}</p>
                        </div>
                    </div>

                    <OceanFilterTabs
                        tabs={[
                            { value: 'items', label: 'Itinerary', icon: Package },
                            { value: 'payments', label: 'Payments', icon: CreditCard },
                            { value: 'timeline', label: 'Timeline', icon: Activity },
                        ]}
                        activeTab={activeTab}
                        onTabChange={setActiveTab}
                    />

                    {activeTab === 'items' && (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-bold text-white">Services & Trips</h3>
                                <Dialog open={isAddItemModalOpen} onOpenChange={setIsAddItemModalOpen}>
                                    <DialogTrigger asChild>
                                        <OceanButton variant="secondary" size="sm" icon={Plus}>Add Item</OceanButton>
                                    </DialogTrigger>
                                    <DialogContent className="bg-[#0b1221]/95 border-white/10 text-white backdrop-blur-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] max-w-lg">
                                        <DialogHeader>
                                            <DialogTitle className="text-2xl font-bold text-white">Add Service to Booking</DialogTitle>
                                        </DialogHeader>

                                        <div className="py-4 space-y-4">
                                            <div className="space-y-2">
                                                <label className="text-label text-white/40">Select Available Session</label>
                                                {loadingSessions ? (
                                                    <div className="py-8 text-center text-white/30 flex items-center justify-center gap-2">
                                                        <Loader2 className="animate-spin size-4" /> Loading sessions...
                                                    </div>
                                                ) : (
                                                    <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                                                        {availableSessions.length === 0 ? (
                                                            <div className="py-8 text-center text-white/30 border border-dashed border-white/10 rounded-xl">
                                                                No upcoming sessions found.
                                                            </div>
                                                        ) : (
                                                            availableSessions.map(session => (
                                                                <button
                                                                    key={session.id}
                                                                    onClick={() => setSelectedSessionId(session.id)}
                                                                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${selectedSessionId === session.id
                                                                        ? 'bg-primary/10 border-primary text-white shadow-neon'
                                                                        : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:border-white/20'
                                                                        }`}
                                                                >
                                                                    <div>
                                                                        <p className="font-semibold text-sm">{session.title}</p>
                                                                        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest opacity-60 mt-1">
                                                                            <span>{format(new Date(session.starts_at), 'MMM d, HH:mm')}</span>
                                                                            <span>•</span>
                                                                            <span>{session.session_type.replace('_', ' ')}</span>
                                                                        </div>
                                                                    </div>
                                                                    {selectedSessionId === session.id && <CheckCircle className="size-5 text-primary" />}
                                                                </button>
                                                            ))
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            {selectedSessionId && (
                                                <div className="space-y-2 pt-4 border-t border-white/10 animate-in fade-in slide-in-from-top-2">
                                                    <label className="text-label text-white/40">Price ({booking.currency})</label>
                                                    <input
                                                        type="number"
                                                        value={newItemPrice}
                                                        onChange={(e) => setNewItemPrice(e.target.value)}
                                                        className="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:ring-1 focus:ring-primary/50 outline-none"
                                                        placeholder="0.00"
                                                    />
                                                </div>
                                            )}
                                        </div>

                                        <DialogFooter>
                                            <OceanButton variant="ghost" onClick={() => setIsAddItemModalOpen(false)}>Cancel</OceanButton>
                                            <OceanButton disabled={!selectedSessionId} onClick={handleAddItemToSession}>Add to Itinerary</OceanButton>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>

                            {booking.items.map((item: any) => (
                                <OceanCard key={item.id} className="p-0 overflow-hidden border-white/10 hover:border-primary/20 transition-all group">
                                    <div className="p-5 md:p-6 flex flex-col md:flex-row gap-6">
                                        <div className="size-14 rounded-2xl bg-white/5 border border-white/10 flex flex-col items-center justify-center shrink-0 group-hover:border-primary/40 transition-all">
                                            {item.item_type === 'dive' ? <Ship className="size-6 text-primary" /> :
                                                item.item_type === 'course' ? <CheckCircle className="size-6 text-primary" /> :
                                                    <Package className="size-6 text-white/30" />}
                                        </div>

                                        <div className="flex-1 space-y-4">
                                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                                <div>
                                                    <h4 className="text-title group-hover:text-primary transition-colors">{item.title}</h4>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <p className="text-label capitalize text-white/40">{item.item_type.replace('_', ' ')}</p>
                                                        {item.assigned_trip_id ? (
                                                            <OceanBadge variant="primary" size="sm" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">LINKED TO TRIP</OceanBadge>
                                                        ) : (
                                                            <OceanBadge variant="secondary" size="sm" className="bg-amber-500/10 text-amber-500 border-amber-500/20">PENDING TRIP</OceanBadge>
                                                        )}
                                                    </div>

                                                    {item.session && (
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 mt-4">
                                                            <div className="flex items-center gap-2 text-xs text-white/50">
                                                                <Calendar className="size-3.5 text-primary/60" />
                                                                <span>{format(new Date(item.session.starts_at), 'EEEE, MMM d, yyyy')}</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 text-xs text-white/50">
                                                                <Clock className="size-3.5 text-primary/60" />
                                                                <span>{format(new Date(item.session.starts_at), 'HH:mm')}</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 text-xs text-white/50 sm:col-span-2">
                                                                <MapPin className="size-3.5 text-primary/60" />
                                                                <span>{item.session.location || 'Oxsegen Dive Center Base'}</span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="text-left md:text-right pt-4 md:pt-0 border-t md:border-t-0 border-white/5">
                                                    <p className="text-xl font-mono font-bold text-white">{booking.currency} {item.line_total.toLocaleString()}</p>
                                                    <p className="text-xs text-white/30">{item.qty} × {item.unit_price}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-end border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-6">
                                            <button
                                                onClick={() => handleRemoveItem(item.id)}
                                                className="p-3 text-white/10 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                                            >
                                                <Trash2 className="size-4" />
                                            </button>
                                        </div>
                                    </div>
                                    {item.assigned_trip_id && (
                                        <Link to={`/app/trips/${item.assigned_trip_id}`} className="block bg-emerald-500/5 px-6 py-2 border-t border-emerald-500/10 text-[10px] font-black uppercase tracking-widest text-emerald-400/60 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all flex items-center justify-between">
                                            <span>Trip Access Granted 🌊</span>
                                            <ExternalLink className="size-3" />
                                        </Link>
                                    )}
                                </OceanCard>
                            ))}

                            {booking.items.length === 0 && (
                                <div className="py-20 text-center text-white/10 border-2 border-dashed border-white/5 rounded-2xl bg-white/2">
                                    <Package className="size-10 mx-auto mb-4 opacity-10" />
                                    <p className="text-title">Empty Itinerary</p>
                                    <p className="text-label mt-1">Add trips or services to this booking.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'payments' && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-bold text-white">Transactions</h3>
                                <Dialog open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
                                    <DialogTrigger asChild>
                                        <OceanButton icon={DollarSign}>Record Payment</OceanButton>
                                    </DialogTrigger>
                                    <DialogContent className="bg-ocean-950/95 border-white/10 text-white backdrop-blur-2xl">
                                        <DialogHeader>
                                            <DialogTitle className="text-title">Record Payment</DialogTitle>
                                        </DialogHeader>
                                        <div className="py-6 space-y-6">
                                            <div className="space-y-2">
                                                <label className="text-label text-white/40">Amount ({booking.currency})</label>
                                                <input
                                                    type="number"
                                                    className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:ring-1 focus:ring-primary/50 focus:border-primary/50 outline-none backdrop-blur-xl"
                                                    value={paymentAmount}
                                                    onChange={(e) => setPaymentAmount(e.target.value)}
                                                    placeholder="0.00"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-label text-white/40">Payment Method</label>
                                                <select
                                                    className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white outline-none backdrop-blur-xl"
                                                    value={paymentMethod}
                                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                                >
                                                    <option value="cash" className="bg-ocean-950">Cash Payment</option>
                                                    <option value="card" className="bg-ocean-950">Credit / Debit Card</option>
                                                    <option value="bank_transfer" className="bg-ocean-950">Bank Wire / Transfer</option>
                                                    <option value="other" className="bg-ocean-950">Other Method</option>
                                                </select>
                                            </div>
                                        </div>
                                        <DialogFooter className="gap-2">
                                            <OceanButton variant="secondary" onClick={() => setIsPaymentModalOpen(false)}>Cancel</OceanButton>
                                            <OceanButton onClick={handleAddPayment}>Process Payment</OceanButton>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>

                            <OceanCard className="overflow-hidden p-0 border-white/10">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-white/5 bg-white/[0.02]">
                                                <th className="px-6 py-5 text-label font-semibold">Processed Date</th>
                                                <th className="px-6 py-5 text-label font-semibold">Payment Method</th>
                                                <th className="px-6 py-5 text-label font-semibold text-right">Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {booking.payments.map((p: any) => (
                                                <tr key={p.id} className="hover:bg-white/[0.01] transition-colors">
                                                    <td className="px-6 py-5 text-sm font-medium text-white/80">{format(new Date(p.paid_at), 'PPP p')}</td>
                                                    <td className="px-6 py-5 text-sm">
                                                        <OceanBadge variant="secondary" className="capitalize">{p.method.replace('_', ' ')}</OceanBadge>
                                                    </td>
                                                    <td className="px-6 py-5 text-right font-mono font-bold text-emerald-400">
                                                        {booking.currency} {p.amount.toLocaleString()}
                                                    </td>
                                                </tr>
                                            ))}
                                            {booking.payments.length === 0 && (
                                                <tr>
                                                    <td colSpan={3} className="px-6 py-16 text-center text-white/10">No transactions recorded yet.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </OceanCard>
                        </div>
                    )}

                    {activeTab === 'timeline' && (
                        <div className="space-y-6">
                            <h3 className="text-xl font-bold text-white">Activity History</h3>
                            <div className="relative pl-8 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-white/10">
                                {booking.events?.map((event: any) => (
                                    <div key={event.id} className="relative">
                                        <div className="absolute -left-8 top-1.5 size-2 bg-primary rounded-full shadow-[0_0_8px_rgba(0,166,215,0.6)]" />
                                        <div className="space-y-1">
                                            <p className="text-sm font-semibold text-white/90">
                                                Status update: <span className="text-primary capitalize">{event.to_status.replace('_', ' ')}</span>
                                            </p>
                                            <p className="text-label text-white/30">{format(new Date(event.created_at), 'PPP p')}</p>
                                            {event.reason && <p className="text-sm text-white/50 mt-3 p-4 rounded-2xl bg-white/2 border border-white/5">"{event.reason}"</p>}
                                        </div>
                                    </div>
                                ))}
                                <div className="relative">
                                    <div className="absolute -left-8 top-1.5 size-2 bg-white/20 rounded-full" />
                                    <div className="space-y-1">
                                        <p className="text-sm font-semibold text-white/60">Booking Created</p>
                                        <p className="text-label text-white/30">{format(new Date(booking.created_at), 'PPP p')}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <aside className="space-y-6 lg:sticky lg:top-8 h-fit">
                    <OceanCard className="p-6 space-y-8">
                        {/* Guest Profile Summary */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-white flex items-center gap-2"><User className="size-4 text-primary" /> Guest Profile</h3>
                            <div className="p-4 rounded-2xl bg-white/2 border border-white/5 group relative overflow-hidden">
                                <div className="flex items-center gap-4 relative z-10">
                                    <div className="size-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-lg">
                                        {booking.customer?.full_name.charAt(0)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-white truncate">{booking.customer?.full_name}</p>
                                        <p className="text-xs text-white/40 truncate">{booking.customer?.email}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => navigate(`/app/customers/${booking.customer_id}`)}
                                    className="w-full mt-4 h-11 rounded-xl bg-white/5 border border-white/10 text-[10px] font-bold uppercase tracking-widest hover:border-primary/50 hover:bg-white/10 transition-all"
                                >
                                    Full Profile
                                </button>
                            </div>
                        </div>

                        {/* Linked Registration */}
                        {registration && (
                            <div className="space-y-4 pt-6 border-t border-white/10">
                                <h3 className="text-lg font-semibold text-white flex items-center gap-3"><LinkIcon className="size-4 text-primary" /> Source Entry</h3>
                                <Link to={`/app/registrations/${registration.id}`} className="block p-4 rounded-2xl bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-all">
                                    <div className="flex justify-between items-center">
                                        <div className="space-y-1">
                                            <p className="text-xs font-bold text-white">Online Registration</p>
                                            <p className="text-[10px] text-white/40 tracking-wider">RECEIVED {format(new Date(registration.created_at), 'MMM d')}</p>
                                        </div>
                                        <ChevronRight className="size-4 text-primary" />
                                    </div>
                                </Link>
                            </div>
                        )}

                        {/* Financial Snapshot */}
                        <div className="space-y-4 pt-6 border-t border-white/10">
                            <h3 className="text-lg font-semibold text-white flex items-center gap-3"><CreditCard className="size-4 text-primary" /> Financials</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center text-label">
                                    <span className="text-white/40">Subtotal</span>
                                    <span className="font-mono text-white/80">{booking.total.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-label">
                                    <span className="text-white/40">Total Paid</span>
                                    <span className="font-mono text-emerald-400">{booking.deposit_paid.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm pt-4 border-t border-white/5 font-bold">
                                    <span className="text-white/40 font-medium">Due</span>
                                    <span className="font-mono text-red-500 text-lg">{booking.balance_due.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>

                        {/* Status Guard */}
                        <div>
                            {booking.balance_due > 0 ? (
                                <div className="p-5 rounded-2xl bg-red-500/5 border border-red-500/10 text-center space-y-2">
                                    <AlertTriangle className="size-6 text-red-500/60 mx-auto" />
                                    <p className="text-xs font-black uppercase tracking-widest text-red-400">Balance Pending</p>
                                    <p className="text-[10px] text-white/30 leading-relaxed uppercase tracking-tighter">Requires {booking.currency} {booking.balance_due.toLocaleString()} to clear.</p>
                                </div>
                            ) : (
                                <div className="p-5 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 text-center space-y-2">
                                    <CheckCircle className="size-6 text-emerald-500/60 mx-auto" />
                                    <p className="text-xs font-black uppercase tracking-widest text-emerald-400">Account Settled</p>
                                </div>
                            )}
                        </div>
                    </OceanCard>

                    {/* Quick Notes */}
                    <OceanCard className="p-6">
                        <h3 className="text-lg font-semibold text-white flex items-center gap-3 mb-4"><Clock className="size-4 text-primary" /> Internal Notes</h3>
                        <div className="p-4 rounded-2xl bg-white/2 border border-white/5 text-sm text-white/50 leading-relaxed">
                            {booking.notes || 'No internal notes or special requests recorded.'}
                        </div>
                    </OceanCard>
                </aside>
            </div>
        </div >
    );
}

