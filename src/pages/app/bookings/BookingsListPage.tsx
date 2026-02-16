import { useState, useEffect } from 'react'
import { Plus, Search, Filter, Calendar, User, ArrowRight, Clock, AlertCircle, RefreshCw } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { OceanButton, OceanCard, OceanBadge } from '../../../components/ocean'
import { OceanPageHeader } from '../../../components/ocean/OceanPageHeader'
import { bookingsApi } from '../../../lib/api/bookings'
import type { Booking } from '../../../types/bookings'
import { format } from 'date-fns'
import { toastError } from '../../../components/ui/Toast'

export default function BookingsListPage() {
    const navigate = useNavigate();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    useEffect(() => {
        loadBookings();
    }, [statusFilter]);

    const loadBookings = async () => {
        try {
            setLoading(true);
            const filters: any = {};
            if (statusFilter !== 'all') filters.status = statusFilter;
            const data = await bookingsApi.list(filters);
            setBookings(data);
        } catch (error) {
            toastError(error);
        } finally {
            setLoading(false);
        }
    };

    const filteredBookings = bookings.filter(b => {
        const searchLower = searchTerm.toLowerCase();
        const bookingNoMatch = b.booking_no.toLowerCase().includes(searchLower);
        const guestMatch = b.customer?.full_name?.toLowerCase().includes(searchLower);
        return bookingNoMatch || !!guestMatch;
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return 'primary';
            case 'reserved': return 'primary';
            case 'inquiry': return 'secondary';
            case 'completed': return 'secondary';
            case 'cancelled':
            case 'no_show': return 'secondary';
            case 'checked_in': return 'primary';
            default: return 'secondary';
        }
    };

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Bookings"
                description="Manage your guest reservations and payments"
                actions={
                    <OceanButton icon={Plus} onClick={() => navigate('/app/bookings/new')}>
                        New Booking
                    </OceanButton>
                }
            />

            {/* Search and Filters Card - Unified with Customers design */}
            <OceanCard className="p-4">
                <div className="space-y-3">
                    {/* Search Bar */}
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40 group-focus-within:text-primary transition-colors" />
                        <input
                            type="text"
                            placeholder="Search by booking # or guest name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/20 transition-all font-body text-sm"
                        />
                    </div>

                    {/* Filter Bar */}
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 pointer-events-none" />
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/20 appearance-none cursor-pointer transition-all"
                            >
                                <option value="all" className="bg-slate-900">All Statuses</option>
                                <option value="inquiry" className="bg-slate-900">Inquiry</option>
                                <option value="reserved" className="bg-slate-900">Reserved</option>
                                <option value="confirmed" className="bg-slate-900">Confirmed</option>
                                <option value="checked_in" className="bg-slate-900">Checked In</option>
                                <option value="completed" className="bg-slate-900">Completed</option>
                            </select>
                        </div>
                        {statusFilter !== 'all' && (
                            <button
                                onClick={() => setStatusFilter('all')}
                                className="px-4 py-2.5 rounded-xl text-sm font-medium bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 hover:text-white transition-all whitespace-nowrap"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                </div>
            </OceanCard>

            {/* Results Count */}
            <div className="flex items-center justify-between text-sm text-white/60">
                <span>{filteredBookings.length} booking{filteredBookings.length !== 1 ? 's' : ''} found</span>
            </div>

            {/* Results Grid - Using Card pattern to match Customers */}
            <div className="grid grid-cols-1 gap-4">
                {filteredBookings.map((booking) => (
                    <div key={booking.id} onClick={() => navigate(`/app/bookings/${booking.id}`)}>
                        <OceanCard className="p-4 md:p-5 hover:border-primary/30 transition-all group cursor-pointer border-white/10 bg-white/5 backdrop-blur-xl">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                {/* Left Side: ID & Guest */}
                                <div className="flex-1 min-w-0 flex items-start gap-4">
                                    <div className="size-12 rounded-2xl bg-primary/10 border border-primary/20 flex flex-col items-center justify-center shrink-0 group-hover:border-primary/40 transition-all text-primary">
                                        <Calendar className="size-6" />
                                    </div>
                                    <div className="space-y-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-mono font-black text-primary tracking-tight text-lg">
                                                {booking.booking_no}
                                            </h3>
                                            <OceanBadge variant={getStatusColor(booking.status)} size="sm" className="capitalize">
                                                {booking.status.replace('_', ' ')}
                                            </OceanBadge>
                                        </div>
                                        <p className="text-white font-semibold group-hover:text-primary transition-colors truncate">
                                            {booking.customer?.full_name}
                                        </p>
                                        <div className="flex items-center gap-3 text-xs text-white/40">
                                            <span>{format(new Date(booking.created_at), 'MMM d, yyyy')}</span>
                                            {booking.total > 0 && (
                                                <div className="flex items-center gap-1.5">
                                                    <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-primary"
                                                            style={{ width: `${Math.min(100, (booking.deposit_paid / booking.total) * 100)}%` }}
                                                        />
                                                    </div>
                                                    <span>{booking.currency} {booking.total.toLocaleString()}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Right Side: Finance Summary / Action */}
                                <div className="flex items-center justify-between md:flex-col md:items-end gap-3 pt-4 md:pt-0 border-t md:border-t-0 border-white/5">
                                    <div className="text-right">
                                        <p className="text-sm font-mono font-bold text-white">
                                            {booking.currency} {booking.total.toLocaleString()}
                                        </p>
                                        <p className={`text-[10px] font-bold tracking-wider ${booking.balance_due <= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                            {booking.balance_due <= 0 ? 'Fully Paid' : `Due: ${booking.currency} ${booking.balance_due.toLocaleString()}`}
                                        </p>
                                    </div>
                                    <div className="size-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/30 group-hover:border-primary/50 group-hover:text-primary group-hover:shadow-[0_0_15px_rgba(0,166,215,0.25)] transition-all">
                                        <ArrowRight className="size-5" />
                                    </div>
                                </div>
                            </div>
                        </OceanCard>
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {filteredBookings.length === 0 && !loading && (
                <OceanCard className="p-16 text-center border-white/10 bg-white/5">
                    <AlertCircle className="size-12 text-white/20 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-white mb-2">No bookings found</h3>
                    <p className="text-sm text-white/50 mb-8 max-w-md mx-auto">
                        We couldn't find any reservations matching your criteria. Try adjusting your filters or search term.
                    </p>
                    <OceanButton icon={Plus} onClick={() => navigate('/app/bookings/new')}>
                        Create New Booking
                    </OceanButton>
                </OceanCard>
            )}

            {loading && (
                <div className="py-20 text-center text-white/20">
                    <RefreshCw className="size-8 animate-spin mx-auto mb-4" />
                    <p className="text-sm">Loading bookings...</p>
                </div>
            )}
        </div>
    );
}
