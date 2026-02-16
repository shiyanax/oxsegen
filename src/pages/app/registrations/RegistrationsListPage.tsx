import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { OceanCard, OceanButton, OceanBadge } from '../../../components/ocean'
import { OceanPageHeader } from '../../../components/ocean/OceanPageHeader'
import { Search, Plus, FileText, Filter, Loader2, User, Calendar, MapPin, Clock } from 'lucide-react'
import { listRegistrations } from '../../../lib/api/registrations'
import type { Registration, RegistrationListFilters } from '../../../types/registrations'
import { toast } from 'react-hot-toast'

export function RegistrationsListPage() {
    const [registrations, setRegistrations] = useState<Registration[]>([])
    const [loading, setLoading] = useState(true)
    const [total, setTotal] = useState(0)
    const [filters, setFilters] = useState<RegistrationListFilters>({
        search: '',
        limit: 50,
        offset: 0
    })

    useEffect(() => {
        loadRegistrations()
    }, [filters])

    const loadRegistrations = async () => {
        try {
            setLoading(true)
            const result = await listRegistrations(filters)
            setRegistrations(result.registrations)
            setTotal(result.total)
        } catch (error: any) {
            toast.error(error.message || 'Failed to load registrations')
        } finally {
            setLoading(false)
        }
    }

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'submitted': return 'primary'
            case 'reviewed': return 'info'
            case 'converted': return 'success'
            case 'cancelled': return 'danger'
            default: return 'secondary'
        }
    }

    const getSourceVariant = (source: string) => {
        return source === 'online' ? 'primary' : 'secondary'
    }

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Registrations"
                description="Pending and processed customer registration forms"
                actions={
                    <>
                        <Link to="/app/registrations/links">
                            <OceanButton variant="secondary">
                                <Clock className="h-4 w-4 mr-2" />
                                Manage Links
                            </OceanButton>
                        </Link>
                        <Link to="/app/registrations/walk-in">
                            <OceanButton>
                                <Plus className="h-4 w-4 mr-2" />
                                Walk-In
                            </OceanButton>
                        </Link>
                    </>
                }
            />

            {/* Filters */}
            <OceanCard className="p-4">
                <div className="flex flex-col md:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
                        <input
                            type="text"
                            placeholder="Search by name, email, or phone..."
                            value={filters.search}
                            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value, offset: 0 }))}
                            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/60"
                        />
                    </div>
                    <div className="flex gap-2">
                        <select
                            value={filters.status || ''}
                            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as any || undefined, offset: 0 }))}
                            className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/60 outline-none"
                        >
                            <option value="" className="bg-slate-900">All Status</option>
                            <option value="submitted" className="bg-slate-900">Submitted</option>
                            <option value="reviewed" className="bg-slate-900">Reviewed</option>
                            <option value="converted" className="bg-slate-900">Converted</option>
                        </select>
                        <select
                            value={filters.source || ''}
                            onChange={(e) => setFilters(prev => ({ ...prev, source: e.target.value as any || undefined, offset: 0 }))}
                            className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/60 outline-none"
                        >
                            <option value="" className="bg-slate-900">All Sources</option>
                            <option value="online" className="bg-slate-900">Online</option>
                            <option value="walk_in" className="bg-slate-900">Walk-In</option>
                        </select>
                    </div>
                </div>
            </OceanCard>

            {/* Content */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : registrations.length === 0 ? (
                <OceanCard className="p-12 text-center text-white/40">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-20" />
                    <p>No registrations found matching your filters.</p>
                </OceanCard>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {registrations.map((reg) => (
                        <OceanCard key={reg.id} className="p-4 md:p-5 hover:border-primary/30 transition-all group">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="space-y-1 flex-1 min-w-0">
                                    <div className="flex items-center gap-3">
                                        <Link to={`/app/registrations/${reg.id}`}>
                                            <h3 className="font-semibold text-white group-hover:text-primary transition-colors">
                                                {reg.full_name}
                                            </h3>
                                        </Link>
                                        <OceanBadge variant={getStatusVariant(reg.status)} size="sm">
                                            {reg.status}
                                        </OceanBadge>
                                        <OceanBadge variant={getSourceVariant(reg.source)} size="sm">
                                            {reg.source === 'walk_in' ? 'Walk-In' : 'Online'}
                                        </OceanBadge>
                                    </div>
                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/50">
                                        <span className="flex items-center gap-1.5 capitalize">
                                            <MapPin className="h-3.5 w-3.5" />
                                            {reg.nationality || 'Unknown'}
                                        </span>
                                        {reg.email && (
                                            <span className="flex items-center gap-1.5">
                                                <User className="h-3.5 w-3.5" />
                                                {reg.email}
                                            </span>
                                        )}
                                        {reg.arrival_date && (
                                            <span className="flex items-center gap-1.5">
                                                <Calendar className="h-3.5 w-3.5" />
                                                {new Date(reg.arrival_date).toLocaleDateString()} - {reg.departure_date ? new Date(reg.departure_date).toLocaleDateString() : '??'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-2">
                                    <span className="text-xs text-white/30">
                                        Submitted {new Date(reg.created_at).toLocaleDateString()}
                                    </span>
                                    {reg.created_customer_id && (
                                        <Link to={`/app/customers/${reg.created_customer_id}`}>
                                            <OceanButton variant="ghost" size="sm" className="text-primary hover:text-primary underline">
                                                View CRM Profile
                                            </OceanButton>
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </OceanCard>
                    ))}
                </div>
            )}
        </div>
    )
}
