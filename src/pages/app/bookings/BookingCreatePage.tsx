import { useState, useEffect } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { User, Plus, Trash2, Calendar, ShoppingBag, ArrowRight } from 'lucide-react'
import { OceanButton, OceanCard, OceanBadge, OceanPageHeader } from '../../../components/ocean'
import { bookingsApi, sessionsApi } from '../../../lib/api/bookings'
import { markRegistrationConverted } from '../../../lib/api/registrations'
import { eventsApi } from '../../../lib/api/events'
import { listProducts } from '../../../lib/api/setup'
import { supabase } from '../../../lib/supabase/client'
import { format } from 'date-fns'
import { toastSuccess, toastError } from '../../../components/ui/Toast'

export default function BookingCreatePage() {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const customerIdParam = searchParams.get('customerId');
    const registrationIdParam = searchParams.get('registrationId') || (location.state as any)?.registrationId;

    const [loading, setLoading] = useState(false);
    const [customers, setCustomers] = useState<any[]>([]);
    const [products, setProducts] = useState<any[]>([]);
    const [sessions, setSessions] = useState<any[]>([]);

    const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
    const [bookingItems, setBookingItems] = useState<any[]>([]);
    const [notes, setNotes] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [cData, pData, sData] = await Promise.all([
                supabase.from('customers').select('id, full_name, email'),
                listProducts(),
                sessionsApi.list({ start: new Date().toISOString() })
            ]);

            setCustomers(cData.data || []);
            setProducts(pData || []);
            setSessions(sData || []);

            // Check location state first
            if (location.state) {
                const { customerId, interests, notes: regNotes } = location.state as any;
                if (customerId) {
                    const customer = cData.data?.find(c => c.id === customerId);
                    if (customer) setSelectedCustomer(customer);
                }
                if (regNotes) setNotes(regNotes);
                // Pre-fill interests as notes for now? Or specific products?
                if (interests?.length) {
                    setNotes(prev => `${prev}\nInterests: ${interests.join(', ')}`.trim());
                }
            } else if (customerIdParam) {
                const customer = cData.data?.find(c => c.id === customerIdParam);
                if (customer) setSelectedCustomer(customer);
            }

            if (registrationIdParam && !selectedCustomer) {
                const { data: reg } = await supabase
                    .from('registrations')
                    .select('*, customer:customers(*)')
                    .eq('id', registrationIdParam)
                    .single();

                if (reg?.customer) {
                    setSelectedCustomer(reg.customer);
                }
                if (reg?.notes && !notes) setNotes(reg.notes);
            }
        } catch (error) {
            toastError(error);
        }
    };

    const addItem = (product: any) => {
        const newItem = {
            id: Math.random().toString(36).substr(2, 9),
            product_id: product.id,
            title: product.name,
            qty: 1,
            unit_price: product.price,
            item_type: product.type,
            session_id: null
        };
        setBookingItems([...bookingItems, newItem]);
    };

    const removeItem = (id: string) => {
        setBookingItems(bookingItems.filter(item => item.id !== id));
    };

    const updateItemSession = (id: string, sessionId: string) => {
        setBookingItems(bookingItems.map(item =>
            item.id === id ? { ...item, session_id: sessionId } : item
        ));
    };

    const subtotal = bookingItems.reduce((sum, item) => sum + (item.unit_price * item.qty), 0);
    const depositRequired = subtotal * 0.2; // 20% default

    const handleCreate = async () => {
        if (!selectedCustomer) return toastError('Please select a customer');
        if (bookingItems.length === 0) return toastError('Add at least one item');

        // Ensure all bookable items have sessions
        const missingSession = bookingItems.find(item =>
            (item.item_type === 'dive' || item.item_type === 'course') && !item.session_id
        );
        if (missingSession) return toastError(`Please select a session for ${missingSession.title}`);

        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();

            const booking = await bookingsApi.create({
                customer_id: selectedCustomer.id,
                registration_id: registrationIdParam || null,
                status: 'inquiry',
                total: subtotal,
                subtotal: subtotal,
                deposit_required: depositRequired,
                notes: notes,
                dive_center_id: (await supabase.rpc('get_my_dive_center_id')).data,
                created_by: user?.id
            });

            // Add items via RPC to handle capacity
            for (const item of bookingItems) {
                if (item.session_id) {
                    await bookingsApi.addItemToSession({
                        booking_id: booking.id,
                        session_id: item.session_id,
                        qty: item.qty,
                        title: item.title,
                        unit_price: item.unit_price,
                        item_type: item.item_type,
                        product_id: item.product_id
                    });
                } else {
                    // Regular item
                    await supabase.from('booking_items').insert({
                        booking_id: booking.id,
                        dive_center_id: booking.dive_center_id,
                        title: item.title,
                        qty: item.qty,
                        unit_price: item.unit_price,
                        line_total: item.unit_price * item.qty,
                        item_type: item.item_type,
                        product_id: item.product_id
                    });
                }
            }

            // Mark registration as converted if it came from one
            if (registrationIdParam) {
                await markRegistrationConverted(registrationIdParam, booking.id);
            }

            // Log general "Booking Created" event (Trigger will also do it, but we can add more metadata here)
            await eventsApi.log({
                entity_type: 'booking',
                entity_id: booking.id,
                event_type: 'booking_created',
                metadata: { total: subtotal, items_count: bookingItems.length }
            });

            toastSuccess('Booking created successfully');
            navigate(`/app/bookings/${booking.id}`);
        } catch (error) {
            toastError(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            <OceanPageHeader
                title="New Booking"
                description="Select guest and build the itinerary"
                onBack={() => navigate(-1)}
            />

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-8">
                <div className="space-y-8">
                    {/* Step 1: Customer */}
                    <OceanCard className="p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <User className="size-5 text-primary" />
                            <h2 className="text-title">Customer Selection</h2>
                        </div>

                        {!selectedCustomer ? (
                            <div className="space-y-4">
                                <select
                                    className="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-4 text-sm focus:ring-primary focus:border-primary outline-none"
                                    onChange={(e) => {
                                        const c = customers.find(curr => curr.id === e.target.value);
                                        if (c) setSelectedCustomer(c);
                                    }}
                                    value=""
                                >
                                    <option value="" disabled className="bg-slate-900">Select an existing customer...</option>
                                    {customers.map(c => (
                                        <option key={c.id} value={c.id} className="bg-slate-900">{c.full_name} ({c.email})</option>
                                    ))}
                                </select>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between p-4 rounded-xl bg-primary/5 border border-primary/20">
                                <div className="flex items-center gap-3">
                                    <div className="size-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                                        {selectedCustomer.full_name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-lg">{selectedCustomer.full_name}</p>
                                        <p className="text-sm text-white/40">{selectedCustomer.email}</p>
                                    </div>
                                </div>
                                <button onClick={() => setSelectedCustomer(null)} className="text-xs text-primary hover:underline">Change</button>
                            </div>
                        )}
                    </OceanCard>

                    {/* Step 2: Items */}
                    <OceanCard className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <ShoppingBag className="size-5 text-primary" />
                                <h2 className="text-title">Booking Items</h2>
                            </div>

                            <div className="flex gap-2">
                                {['dive', 'course', 'rental', 'retail'].map(type => (
                                    <button
                                        key={type}
                                        onClick={() => { }} // Could pull up a picker
                                        className="hidden"
                                    >Add {type}</button>
                                ))}
                            </div>
                        </div>

                        {/* Product Picker */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
                            {products.filter(p => !['addon', 'fee'].includes(p.type)).slice(0, 6).map(product => (
                                <button
                                    key={product.id}
                                    onClick={() => addItem(product)}
                                    className="p-3 rounded-xl bg-white/5 border border-white/10 hover:border-primary/50 text-left transition-all group"
                                >
                                    <p className="text-xs font-bold uppercase tracking-widest text-white/30 mb-1">{product.type}</p>
                                    <p className="text-sm font-medium group-hover:text-primary mb-1">{product.name}</p>
                                    <p className="text-xs text-primary font-mono">{product.price.toLocaleString()} {product.currency || 'USD'}</p>
                                </button>
                            ))}
                        </div>

                        {/* Itinerary */}
                        <div className="space-y-4">
                            {bookingItems.length === 0 && (
                                <div className="border-2 border-dashed border-white/5 rounded-2xl py-12 flex flex-col items-center text-white/20">
                                    <ShoppingBag className="size-10 mb-2 opacity-10" />
                                    <p>Your itinerary is empty. Add products above.</p>
                                </div>
                            )}

                            {bookingItems.map((item) => (
                                <div key={item.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-[10px] font-black uppercase text-white/40 tracking-wider font-mono">{item.item_type}</p>
                                            <p className="font-semibold">{item.title}</p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <p className="font-mono text-sm">{item.unit_price} x {item.qty}</p>
                                            <button onClick={() => removeItem(item.id)} className="text-white/20 hover:text-red-400 p-1">
                                                <Trash2 className="size-4" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Session Picker for dives/courses */}
                                    {(item.item_type === 'dive' || item.item_type === 'course') && (
                                        <div className="pt-3 border-t border-white/5">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Calendar className="size-3 text-primary" />
                                                <span className="text-[10px] font-bold uppercase text-white/60">Schedule Session</span>
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                {sessions.filter(s => s.session_type === (item.item_type === 'dive' ? 'dive_trip' : 'course')).map(s => (
                                                    <button
                                                        key={s.id}
                                                        onClick={() => updateItemSession(item.id, s.id)}
                                                        className={`w-full flex items-center justify-between p-2 rounded-lg text-xs border transition-all ${item.session_id === s.id
                                                            ? 'bg-primary/20 border-primary text-primary shadow-[0_0_12px_rgba(0,166,215,0.2)]'
                                                            : 'bg-white/5 border-white/10 text-white/60 hover:border-white/20'
                                                            }`}
                                                    >
                                                        <div className="text-left">
                                                            <div className="font-bold">{s.title}</div>
                                                            <div className="flex gap-2 text-[10px] opacity-70">
                                                                <span>{format(new Date(s.starts_at), 'MMM d, HH:mm')}</span>
                                                                <span>•</span>
                                                                <span>{s.fleet_mode === 'vehicle' && s.vehicle ? s.vehicle.name : 'No Fleet'}</span>
                                                            </div>
                                                        </div>
                                                        <div className={`text-[10px] font-mono ${s.capacity_reserved >= s.capacity_total ? 'text-red-400' : ''}`}>
                                                            {s.capacity_reserved}/{s.capacity_total}
                                                        </div>
                                                    </button>
                                                ))}
                                                {sessions.filter(s => s.session_type === (item.item_type === 'dive' ? 'dive_trip' : 'course')).length === 0 && (
                                                    <p className="text-xs text-red-400/60 p-2 border border-red-500/20 bg-red-500/5 rounded">
                                                        No sessions available. Create one in Sessions first.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </OceanCard>

                    <OceanCard className="p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Plus className="size-5 text-primary" />
                            <h2 className="text-title">Booking Notes</h2>
                        </div>
                        <textarea
                            className="w-full h-32 bg-white/5 border border-white/10 rounded-xl p-4 text-sm focus:ring-primary focus:border-primary outline-none"
                            placeholder="Add special requests or booking notes..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </OceanCard>
                </div>

                <div className="space-y-6">
                    <OceanCard className="p-6 sticky top-24 border-primary/20 shadow-primary/5">
                        <h2 className="text-headline mb-6">Summary</h2>

                        <div className="space-y-4 mb-8">
                            <div className="flex justify-between text-body">
                                <span className="text-white/40">Subtotal</span>
                                <span>USD {subtotal.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-body">
                                <span className="text-white/40">Tax (0%)</span>
                                <span>USD 0.00</span>
                            </div>
                            <div className="pt-4 border-t border-white/10 flex justify-between">
                                <span className="font-semibold text-lg">Total</span>
                                <span className="font-mono text-xl text-primary font-bold">USD {subtotal.toLocaleString()}</span>
                            </div>
                        </div>

                        <div className="p-4 rounded-xl bg-white/5 border border-white/10 mb-8 space-y-2">
                            <div className="flex justify-between text-xs font-medium">
                                <span className="text-white/40">Required Deposit (20%)</span>
                                <span className="text-white">USD {depositRequired.toLocaleString()}</span>
                            </div>
                        </div>

                        <OceanButton
                            className="w-full h-14 text-lg font-bold"
                            disabled={loading || bookingItems.length === 0 || !selectedCustomer}
                            onClick={handleCreate}
                        >
                            {loading ? 'Processing...' : 'Create Booking'}
                        </OceanButton>
                        <p className="text-[10px] text-center text-white/30 uppercase tracking-widest mt-4 font-bold">Pressing create will deduct capacity</p>
                    </OceanCard>
                </div>
            </div>
        </div>
    );
}
