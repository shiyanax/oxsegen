import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, FileText, Filter, Download, Plus, Eye, XCircle } from 'lucide-react';
import { OceanButton, OceanCard, OceanBadge, OceanPageHeader, OceanInput } from '../../../components/ocean';
import { financeApi } from '../../../lib/api/finances';
import { toastSuccess, toastError } from '../../../components/ui/Toast';
import { format } from 'date-fns';
import { cn } from '../../../lib/utils/cn';

export default function InvoiceListPage() {
    const navigate = useNavigate();
    const [invoices, setInvoices] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        loadInvoices();
    }, [statusFilter]);

    const loadInvoices = async () => {
        try {
            setLoading(true);
            const data = await financeApi.getInvoices();
            setInvoices(data || []);
        } catch (error) {
            toastError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleVoid = async (id: string) => {
        if (!confirm("Are you sure you want to void this invoice?")) return;
        try {
            await financeApi.voidInvoice(id);
            toastSuccess("Invoice voided");
            loadInvoices();
        } catch (error) {
            toastError(error);
        }
    };

    const getStatusVariant = (status: string): "primary" | "secondary" | "destructive" | "default" | "outline" | null => {
        switch (status) {
            case 'paid': return 'primary';
            case 'draft': return 'secondary';
            case 'void': return 'destructive';
            case 'partial': return 'default';
            default: return 'outline';
        }
    };

    const filteredInvoices = invoices.filter(inv => {
        const matchesSearch = inv.invoice_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
            inv.customer?.full_name?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Invoices & Billing"
                description="Manage all customer transactions and billing history"
                actions={
                    <div className="flex gap-2">
                        <OceanButton variant="secondary">
                            <Download className="mr-2 h-4 w-4" /> Export CSV
                        </OceanButton>
                        <OceanButton onClick={() => navigate('/app/finance/pos')}>
                            <Plus className="mr-2 h-4 w-4" /> New Transaction
                        </OceanButton>
                    </div>
                }
            />

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex gap-2 overflow-x-auto pb-2 w-full md:w-auto">
                    {['all', 'paid', 'partial', 'draft', 'void'].map(f => (
                        <button
                            key={f}
                            onClick={() => setStatusFilter(f)}
                            className={cn(
                                "px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap capitalize border",
                                statusFilter === f
                                    ? "bg-transparent text-primary border-primary shadow-[0_0_15px_rgba(0,166,215,0.4)] hover:bg-primary/10"
                                    : "bg-white/5 text-white/60 border-white/5 hover:bg-white/10"
                            )}
                        >
                            {f}
                        </button>
                    ))}
                </div>
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-white/40" />
                    <OceanInput
                        placeholder="Search invoice no or customer..."
                        className="pl-9"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* List */}
            <div className="grid gap-4">
                {filteredInvoices.map(inv => (
                    <OceanCard
                        key={inv.id}
                        className="p-5 hover:border-primary/20 transition-all group overflow-hidden"
                    >
                        <div className="flex flex-col gap-5">
                            {/* Header Row */}
                            <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                                        <span className="font-mono text-primary font-bold text-lg tracking-tight">
                                            {inv.invoice_no}
                                        </span>
                                        <OceanBadge variant={getStatusVariant(inv.status)} className="capitalize h-5 text-[10px]">
                                            {inv.status}
                                        </OceanBadge>
                                    </div>
                                    <div className="text-sm text-white/90 font-bold group-hover:text-primary transition-colors">
                                        {inv.customer?.full_name || 'Walk-in Customer'}
                                    </div>
                                    <div className="text-[10px] text-white/40 mt-1 uppercase tracking-widest font-medium">
                                        {format(new Date(inv.created_at), 'MMM d, yyyy • HH:mm')}
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                    <div className="text-[10px] uppercase font-bold tracking-[0.1em] text-white/30">Grand Total</div>
                                    <div className="text-xl font-mono font-bold text-white tracking-tighter">
                                        ${Number(inv.total).toFixed(2)}
                                    </div>
                                </div>
                            </div>

                            {/* Details Grid for Mobile / Row for Desktop */}
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 rounded-xl bg-white/5 border border-white/5 shadow-inner">
                                <div className="space-y-0.5">
                                    <div className="text-[10px] uppercase font-bold tracking-widest text-white/30">Tax</div>
                                    <div className="text-sm font-mono text-white/60">${Number(inv.tax_total || 0).toFixed(2)}</div>
                                </div>
                                <div className="space-y-0.5">
                                    <div className="text-[10px] uppercase font-bold tracking-widest text-white/30">Paid</div>
                                    <div className="text-sm font-mono text-emerald-400/80">${Number(inv.amount_paid || 0).toFixed(2)}</div>
                                </div>
                                <div className="space-y-0.5 col-span-2 md:col-span-1">
                                    <div className="text-[10px] uppercase font-bold tracking-widest text-white/30">Balance Due</div>
                                    <div className={cn(
                                        "text-sm font-mono font-bold",
                                        Number(inv.balance_due) > 0 ? "text-red-400" : "text-emerald-400"
                                    )}>
                                        ${Number(inv.balance_due).toFixed(2)}
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2 pt-1">
                                <OceanButton
                                    variant="secondary"
                                    size="sm"
                                    className="flex-1 md:flex-none h-11 text-xs font-bold"
                                    onClick={() => navigate(`/app/finance/invoices/${inv.id}`)}
                                >
                                    <Eye className="size-4 mr-2" /> View Details
                                </OceanButton>
                                {inv.status !== 'void' && (
                                    <button
                                        onClick={() => handleVoid(inv.id)}
                                        className="h-11 px-4 rounded-xl bg-red-500/5 text-red-400 border border-red-500/10 hover:bg-red-500 hover:text-white transition-all active:scale-95 text-xs font-bold"
                                    >
                                        Void
                                    </button>
                                )}
                            </div>
                        </div>
                    </OceanCard>
                ))}

                {filteredInvoices.length === 0 && !loading && (
                    <div className="text-center py-20 bg-white/5 rounded-2xl border border-white/5 border-dashed">
                        <FileText className="size-12 text-white/10 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-white/40">No invoices found</h3>
                        <p className="text-sm text-white/20">Try adjusting your filters or search query</p>
                    </div>
                )}
            </div>
        </div>
    );
}
