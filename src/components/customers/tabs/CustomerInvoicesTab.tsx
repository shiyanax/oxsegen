import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase/client'
import { OceanCard, OceanBadge } from '../../ocean'
import { FileText, Loader2, DollarSign, Calendar, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'

export function CustomerInvoicesTab({ customerId }: { customerId: string }) {
    const [invoices, setInvoices] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (customerId) loadInvoices()
    }, [customerId])

    const loadInvoices = async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('invoices')
                .select('*')
                .eq('customer_id', customerId)
                .order('created_at', { ascending: false })

            if (error) throw error
            setInvoices(data || [])
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-10">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
        )
    }

    if (invoices.length === 0) {
        return (
            <div className="text-center py-10 text-white/20">
                <FileText className="h-10 w-10 mx-auto mb-2 opacity-10" />
                <p>No invoices found for this customer.</p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 gap-4">
            {invoices.map((inv) => (
                <OceanCard key={inv.id} className="p-4 hover:border-primary/30 transition-all group">
                    <Link to={`/app/finance/pos?invoiceId=${inv.id}`} className="flex justify-between items-center">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-white group-hover:text-primary transition-colors uppercase tracking-tight">
                                    {inv.invoice_no}
                                </span>
                                <OceanBadge variant={inv.status === 'paid' ? 'success' : inv.status === 'partial' ? 'warning' : 'primary'}>
                                    {inv.status}
                                </OceanBadge>
                            </div>
                            <div className="flex gap-4 text-xs text-white/40">
                                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {format(new Date(inv.created_at), 'MMM d, yyyy')}</span>
                                <span className="flex items-center gap-1 font-mono text-primary/60"><DollarSign className="h-3 w-3" /> {inv.total?.toLocaleString()} ({inv.currency || 'USD'})</span>
                                {inv.balance_due > 0 && (
                                    <span className="text-red-400 font-bold ml-2">Due: {inv.balance_due.toLocaleString()}</span>
                                )}
                            </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-white/20 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </Link>
                </OceanCard>
            ))}
        </div>
    )
}
