
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { tenantApi, type DiveCenterStatus } from '../../lib/api/tenant'
import { OceanCard, OceanButton } from '../../components/ocean'
import { Loader2, ArrowRight, Filter, ChevronDown } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { ListFilter } from 'lucide-react'

export function ApprovalsListPage() {
    const [centers, setCenters] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState<DiveCenterStatus | 'all'>('all')

    const fetchCenters = async () => {
        try {
            setLoading(true)
            // If filter is 'all', pass undefined to list all
            const statusArg = filter === 'all' ? undefined : filter
            const data = await tenantApi.listDiveCentersForAdmin(statusArg)
            setCenters(data || [])
        } catch (error) {
            console.error("Failed to list centers", error)
        } finally {
            setLoading(false)
        }
    }

    // Trigger fetch when filter changes
    useEffect(() => {
        fetchCenters()
    }, [filter])

    const getStatusVariant = (status: DiveCenterStatus) => {
        switch (status) {
            case 'approved': return 'success'
            case 'pending': return 'warning'
            case 'suspended': return 'danger'
            case 'rejected': return 'danger'
            default: return 'default'
        }
    }

    return (
        <div className="space-y-6">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Dive Centers</h1>
                    <p className="text-sm text-white/50 mt-1">Manage onboarding and approvals</p>
                </div>

                {/* Status Filter Select */}
                <div className="relative min-w-[200px]">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none">
                        <ListFilter className="size-4" />
                    </div>
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value as any)}
                        className="w-full bg-[#131b2c] border border-white/10 rounded-xl py-2.5 pl-10 pr-10 text-sm text-white appearance-none cursor-pointer hover:border-white/20 hover:bg-[#1a2436] focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium capitalize shadow-lg"
                    >
                        <option value="all">All Applications</option>
                        <option value="pending">Pending Review</option>
                        <option value="approved">Approved</option>
                        <option value="suspended">Suspended</option>
                        <option value="rejected">Rejected</option>
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none">
                        <ChevronDown className="size-4" />
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 text-white/40 animate-pulse">
                    <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                    <p className="text-sm">Loading applications...</p>
                </div>
            ) : centers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white/[0.02] border border-white/5 rounded-3xl border-dashed">
                    <Filter className="h-10 w-10 text-white/20 mb-4" />
                    <p className="text-white/60 font-medium">No dive centers found</p>
                    <p className="text-xs text-white/30 mt-1">Try changing the filter</p>
                </div>
            ) : (
                <>
                    {/* Desktop Table View */}
                    <div className="hidden md:block animate-in fade-in duration-500">
                        <OceanCard className="overflow-hidden border border-white/10 shadow-2xl bg-white/[0.02] backdrop-blur-xl">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-[#131b2c] border-b border-white/10 text-white/60">
                                        <tr>
                                            <th className="px-6 py-4 font-semibold uppercase tracking-wider text-xs">Organization</th>
                                            <th className="px-6 py-4 font-semibold uppercase tracking-wider text-xs">Status</th>
                                            <th className="px-6 py-4 font-semibold uppercase tracking-wider text-xs">Submission Date</th>
                                            <th className="px-6 py-4 font-semibold uppercase tracking-wider text-xs text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5 bg-[#0c1222]">
                                        {centers.map((center) => (
                                            <tr key={center.id} className="hover:bg-white/[0.03] transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col">
                                                        <span className="font-semibold text-white/90 group-hover:text-primary transition-colors">{center.name}</span>
                                                        <span className="text-xs text-white/40">{center.email || 'No email'}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Badge variant={getStatusVariant(center.status)} className="capitalize px-2.5 py-0.5 shadow-none ring-1 ring-inset ring-white/10">
                                                        {center.status}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 text-white/60 text-sm font-mono">
                                                    {center.created_at ? new Date(center.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '-'}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <Link to={`/admin/approvals/${center.id}`}>
                                                        <OceanButton size="sm" variant="ghost" className="h-8 w-8 p-0 text-white/50 hover:text-white hover:bg-primary/20">
                                                            <ArrowRight className="h-4 w-4" />
                                                        </OceanButton>
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </OceanCard>
                    </div>

                    {/* Mobile Card View */}
                    <div className="md:hidden grid grid-cols-1 gap-6 pb-20 animate-in slide-in-from-bottom-4 duration-500">
                        {centers.map((center) => (
                            <Link key={center.id} to={`/admin/approvals/${center.id}`} className="block group">
                                <OceanCard className="p-5 border border-white/10 shadow-lg active:scale-[0.98] transition-all bg-[#131b2c] hover:bg-[#1a2436] backdrop-blur-md relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
                                        <ArrowRight className="h-5 w-5 text-primary -ml-2 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                    <div className="space-y-4">
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <Badge variant={getStatusVariant(center.status)} className="text-[10px] uppercase tracking-wider px-2 py-0.5">
                                                    {center.status}
                                                </Badge>
                                                <span className="text-[10px] text-white/30 font-mono">
                                                    {center.created_at ? new Date(center.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}
                                                </span>
                                            </div>
                                            <h3 className="text-lg font-bold text-white group-hover:text-primary transition-colors pr-8">
                                                {center.name}
                                            </h3>
                                            <p className="text-sm text-white/50 truncate">
                                                {center.email || 'No email provided'}
                                            </p>
                                        </div>

                                        <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                                            <span className="text-xs text-primary font-medium">Review Application</span>
                                        </div>
                                    </div>
                                </OceanCard>
                            </Link>
                        ))}
                    </div>
                </>
            )}
        </div>
    )
}
