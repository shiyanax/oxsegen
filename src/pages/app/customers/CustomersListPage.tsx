import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { OceanCard, OceanButton, OceanBadge } from '../../../components/ocean'
import { OceanPageHeader } from '../../../components/ocean/OceanPageHeader'
import { Search, Plus, Users, Filter, Loader2, AlertCircle, FileText, RefreshCw } from 'lucide-react'
import { listCustomers } from '../../../lib/api/customers'
import type { Customer, CustomerWithFlags, CustomerListFilters } from '../../../types/customers'
import { toast } from 'react-hot-toast'
import { format as formattedDate } from 'date-fns'

export function CustomersListPage() {
    const [customers, setCustomers] = useState<CustomerWithFlags[]>([])
    const [loading, setLoading] = useState(true)
    const [total, setTotal] = useState(0)
    const [filters, setFilters] = useState<CustomerListFilters>({
        search: '',
        limit: 50,
        offset: 0
    })

    useEffect(() => {
        loadCustomers()
    }, [filters])

    const loadCustomers = async () => {
        try {
            setLoading(true)
            const result = await listCustomers(filters)
            setCustomers(result.customers as CustomerWithFlags[])
            setTotal(result.total)
        } catch (error: any) {
            toast.error(error.message || 'Failed to load customers')
        } finally {
            setLoading(false)
        }
    }

    const handleSearch = (value: string) => {
        setFilters(prev => ({ ...prev, search: value, offset: 0 }))
    }

    const toggleFlagFilter = (flag: 'medical_pending' | 'cert_missing' | 'needs_refresher') => {
        setFilters(prev => ({
            ...prev,
            [flag]: prev[flag] === true ? undefined : true,
            offset: 0
        }))
    }

    const clearFilters = () => {
        setFilters({
            search: '',
            limit: 50,
            offset: 0
        })
    }

    const hasActiveFilters = filters.search || filters.medical_pending || filters.cert_missing || filters.needs_refresher

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Customers"
                description="Manage your customer profiles and documents"
                actions={
                    <Link to="/app/customers/new">
                        <OceanButton>
                            <Plus className="h-4 w-4 mr-2" />
                            New Customer
                        </OceanButton>
                    </Link>
                }
            />

            {/* Search and Filters Refined */}
            <OceanCard className="p-4 md:p-6 bg-white/5 border-white/10 backdrop-blur-xl">
                <div className="flex flex-col md:flex-row gap-4">
                    {/* Search Bar */}
                    <div className="relative flex-1 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/30 group-focus-within:text-primary transition-colors" />
                        <input
                            type="text"
                            placeholder="Search by name, email, or phone..."
                            value={filters.search || ''}
                            onChange={(e) => handleSearch(e.target.value)}
                            className="w-full pl-12 pr-4 h-12 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/30 transition-all text-sm sm:text-base shadow-inner"
                        />
                    </div>

                    <div className="flex gap-2">
                        {/* Status Filter Refined */}
                        <div className="relative flex-1 sm:min-w-[200px]">
                            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30 pointer-events-none" />
                            <select
                                value={
                                    filters.medical_pending ? 'medical_pending' :
                                        filters.cert_missing ? 'cert_missing' :
                                            filters.needs_refresher ? 'needs_refresher' :
                                                ''
                                }
                                onChange={(e) => {
                                    clearFilters()
                                    if (e.target.value) {
                                        toggleFlagFilter(e.target.value as 'medical_pending' | 'cert_missing' | 'needs_refresher')
                                    }
                                }}
                                className="w-full pl-11 pr-10 h-12 bg-white/5 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/30 appearance-none cursor-pointer hover:bg-white/10 transition-all"
                            >
                                <option value="" className="bg-[#1a202e]">All Statuses</option>
                                <option value="medical_pending" className="bg-[#1a202e]">⚠️ Medical Action Required</option>
                                <option value="cert_missing" className="bg-[#1a202e]">📜 Missing Certificates</option>
                                <option value="needs_refresher" className="bg-[#1a202e]">🔄 Needs Refresher</option>
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-white/20">
                                <Users className="size-4" />
                            </div>
                        </div>

                        {hasActiveFilters && (
                            <button
                                onClick={clearFilters}
                                className="h-12 px-5 rounded-2xl text-sm font-bold bg-white/10 text-white hover:bg-red-500/10 hover:text-red-400 border border-white/10 hover:border-red-500/20 transition-all active:scale-95 flex items-center gap-2"
                            >
                                <RefreshCw className="size-4" />
                                <span className="hidden sm:inline">Reset</span>
                            </button>
                        )}
                    </div>
                </div>
            </OceanCard>

            {/* Results Header */}
            <div className="flex items-center justify-between pb-2">
                <div className="flex items-center gap-3">
                    <div className="h-5 w-1 bg-primary rounded-full" />
                    <h2 className="text-sm font-bold text-white/60 uppercase tracking-[0.2em]">{total} Total Customers Found</h2>
                </div>
            </div>

            {/* Customers List Refined */}
            {loading ? (
                <div className="flex items-center justify-center py-24">
                    <div className="relative">
                        <div className="size-16 rounded-full border-2 border-primary/5 animate-ping" />
                        <Loader2 className="h-8 w-8 animate-spin text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                    </div>
                </div>
            ) : customers.length === 0 ? (
                <OceanCard className="p-16 text-center border-dashed border-white/5 bg-transparent">
                    <div className="size-20 rounded-[2rem] bg-white/5 flex items-center justify-center mx-auto mb-6 rotate-12 group-hover:rotate-0 transition-transform">
                        <Users className="h-10 w-10 text-white/10" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Empty Records</h3>
                    <p className="text-sm text-white/30 max-w-xs mx-auto mb-8 leading-relaxed">
                        {hasActiveFilters
                            ? "No customers match your current search and filter criteria."
                            : "Your dive center doesn't have any customers yet. Start growing your community."
                        }
                    </p>
                    {!hasActiveFilters && (
                        <Link to="/app/customers/new">
                            <OceanButton className="rounded-2xl h-14 px-8 text-base font-bold">
                                <Plus className="h-5 w-5 mr-3" />
                                Registration Wizard
                            </OceanButton>
                        </Link>
                    )}
                </OceanCard>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {customers.map((customer) => (
                        <Link key={customer.id} to={`/app/customers/${customer.id}`}>
                            <OceanCard className="p-5 hover:border-primary/40 hover:-translate-y-1 transition-all group cursor-pointer relative overflow-hidden h-full flex flex-col justify-between">
                                {/* Decorative Blur */}
                                <div className="absolute top-0 right-0 size-24 bg-primary/5 blur-3xl -mr-12 -mt-12 group-hover:bg-primary/10 transition-colors" />

                                <div className="relative space-y-4">
                                    <div className="flex items-start justify-between">
                                        <div className="size-12 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 flex items-center justify-center text-white font-bold text-xl group-hover:border-primary/40 transition-colors shadow-lg">
                                            {customer.full_name.charAt(0)}
                                        </div>
                                        <div className="text-[10px] text-white/20 font-bold uppercase tracking-widest bg-white/5 px-2 py-1 rounded-full border border-white/5">
                                            #{customer.id.substring(0, 4)}
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-lg font-bold text-white group-hover:text-primary transition-colors leading-tight mb-1">
                                            {customer.full_name}
                                        </h3>
                                        <div className="text-xs text-white/40 flex items-center gap-1.5 line-clamp-1">
                                            <AlertCircle className="size-3" />
                                            {customer.email || 'No email attached'}
                                        </div>
                                    </div>

                                    {/* Action Badges */}
                                    {(customer.flags?.medical_pending || customer.flags?.cert_missing || customer.flags?.needs_refresher) && (
                                        <div className="flex flex-wrap gap-2 py-1">
                                            {customer.flags?.medical_pending && (
                                                <div className="h-6 px-2.5 rounded-full bg-red-500/10 text-red-500 border border-red-500/20 text-[10px] font-bold flex items-center gap-1.5 uppercase tracking-tighter shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                                                    <AlertCircle className="size-3" /> Medical
                                                </div>
                                            )}
                                            {customer.flags?.cert_missing && (
                                                <div className="h-6 px-2.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] font-bold flex items-center gap-1.5 uppercase tracking-tighter shadow-[0_0_15px_rgba(245,158,11,0.1)]">
                                                    <FileText className="size-3" /> Cert
                                                </div>
                                            )}
                                            {customer.flags?.needs_refresher && (
                                                <div className="h-6 px-2.5 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20 text-[10px] font-bold flex items-center gap-1.5 uppercase tracking-tighter shadow-[0_0_15px_rgba(59,130,246,0.1)]">
                                                    <RefreshCw className="size-3" /> Refresher
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
                                    <div className="text-white/30 flex items-center gap-1">
                                        <Users className="size-3" />
                                        {customer.nationality || 'Foreign Guest'}
                                    </div>
                                    <div className="text-white/20">
                                        Joined {formattedDate(new Date(customer.created_at), 'MMM yyyy')}
                                    </div>
                                </div>
                            </OceanCard>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    )
}
