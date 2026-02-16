
import { useEffect, useState } from 'react'
import { OceanPageHeader, OceanCard, OceanBadge, OceanButton } from '../../../components/ocean'
import { listMaintenanceDue } from '../../../lib/api/machines'
import type { MaintenanceDueItem } from '../../../types/machines'
import { Loader2, AlertTriangle, CheckCircle, Clock, Wrench } from 'lucide-react'
import { toast } from 'react-hot-toast'

export default function MaintenanceDashboardPage() {
    const [loading, setLoading] = useState(true)
    const [items, setItems] = useState<MaintenanceDueItem[]>([])
    const [tab, setTab] = useState<'next_7_days' | 'overdue' | 'next_30_days'>('next_7_days')

    useEffect(() => {
        loadData()
    }, [])

    async function loadData() {
        setLoading(true)
        try {
            // Fetch everything relevant
            const data = await listMaintenanceDue()
            setItems(data)
        } catch (error) {
            console.error(error)
            toast.error('Failed to load maintenance data')
        } finally {
            setLoading(false)
        }
    }

    // Filter logic
    const filteredItems = items.filter(item => {
        if (tab === 'overdue') return item.severity === 'overdue'
        if (tab === 'next_7_days') return item.severity === 'overdue' || item.severity === 'due_7_days'
        if (tab === 'next_30_days') return true // The view logic handles 'due_soon' etc. Ideally we filter by date but view gives us severity. 
        // View returns everything relevant? `view_maintenance_due` returns ALL active rules with calculated due dates.
        // Actually, looking at my view SQL, I return everything that has a rule!
        // So I should filter based on dates/hours client side if I want strict "Next 30 days".
        // For now, I'll show all pending maintenance in "Next 30 days" tab (or rename it "All Upcoming").
        return true
    })

    // Sort by most urgent
    const sortedItems = [...filteredItems].sort((a, b) => {
        // Overdue first
        if (a.severity === 'overdue' && b.severity !== 'overdue') return -1
        if (b.severity === 'overdue' && a.severity !== 'overdue') return 1

        // Then by date
        const dateA = a.due_date ? new Date(a.due_date).getTime() : 9999999999999
        const dateB = b.due_date ? new Date(b.due_date).getTime() : 9999999999999
        return dateA - dateB
    })

    const counts = {
        overdue: items.filter(i => i.severity === 'overdue').length,
        due_7_days: items.filter(i => i.severity === 'due_7_days').length,
        total: items.length
    }

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Maintenance Dashboard"
                subtitle="Track equipment health and upcoming service tasks"
                actions={
                    <OceanButton onClick={loadData} variant="secondary" size="sm">
                        Refresh
                    </OceanButton>
                }
            />

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <OceanCard className="p-4 flex items-center gap-4">
                    <div className="p-3 rounded-full bg-red-500/10 text-red-500">
                        <AlertTriangle className="size-6" />
                    </div>
                    <div>
                        <p className="text-sm text-white/50">Overdue Tasks</p>
                        <p className="text-2xl font-bold text-white">{counts.overdue}</p>
                    </div>
                </OceanCard>
                <OceanCard className="p-4 flex items-center gap-4">
                    <div className="p-3 rounded-full bg-yellow-500/10 text-yellow-500">
                        <Clock className="size-6" />
                    </div>
                    <div>
                        <p className="text-sm text-white/50">Due Next 7 Days</p>
                        <p className="text-2xl font-bold text-white">{counts.due_7_days}</p>
                    </div>
                </OceanCard>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-white/10 pb-1">
                <button
                    onClick={() => setTab('next_7_days')}
                    className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${tab === 'next_7_days'
                        ? 'text-primary border-b-2 border-primary bg-white/5'
                        : 'text-white/50 hover:text-white hover:bg-white/5'
                        }`}
                >
                    Due Next Week
                </button>
                <button
                    onClick={() => setTab('overdue')}
                    className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${tab === 'overdue'
                        ? 'text-red-400 border-b-2 border-red-500 bg-white/5'
                        : 'text-white/50 hover:text-white hover:bg-white/5'
                        }`}
                >
                    Overdue ({counts.overdue})
                </button>
                <button
                    onClick={() => setTab('next_30_days')}
                    className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${tab === 'next_30_days'
                        ? 'text-primary border-b-2 border-primary bg-white/5'
                        : 'text-white/50 hover:text-white hover:bg-white/5'
                        }`}
                >
                    All Upcoming
                </button>
            </div>

            {/* List */}
            {loading ? (
                <div className="flex justify-center p-12">
                    <Loader2 className="size-8 animate-spin text-primary" />
                </div>
            ) : sortedItems.length === 0 ? (
                <div className="text-center p-12 bg-white/5 rounded-2xl border border-white/10">
                    <CheckCircle className="size-12 text-green-500/50 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-white">All Systems Go</h3>
                    <p className="text-white/50">No maintenance tasks found for this period.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {sortedItems.map((item, idx) => (
                        <OceanCard key={`${item.asset_type}-${item.asset_id}-${item.task_name}-${idx}`} className="p-4 md:p-6 transition hover:border-primary/30">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex items-start gap-4">
                                    <div className={`p-3 rounded-xl border ${item.severity === 'overdue' ? 'bg-red-500/10 border-red-500/20 text-red-500' :
                                        item.severity === 'due_7_days' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500' :
                                            'bg-primary/10 border-primary/20 text-primary'
                                        }`}>
                                        <Wrench className="size-5" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="font-semibold text-white">{item.task_name}</h3>
                                            {item.severity === 'overdue' && (
                                                <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-xs font-bold uppercase tracking-wider">Overdue</span>
                                            )}
                                        </div>
                                        <p className="text-sm text-white/60">
                                            {item.asset_name}
                                            <span className="opacity-50 mx-2">•</span>
                                            <span className="capitalize">{item.asset_type.replace('_', ' ')}</span>
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start md:items-end flex-col gap-1 text-right">
                                    {item.due_date && (
                                        <div className="text-sm">
                                            <span className="text-white/40 mr-2">Due Date:</span>
                                            <span className={`font-medium ${item.severity === 'overdue' ? 'text-red-400' : 'text-white'}`}>
                                                {new Date(item.due_date).toLocaleDateString()}
                                            </span>
                                        </div>
                                    )}
                                    {item.due_at_hours && (
                                        <div className="text-sm">
                                            <span className="text-white/40 mr-2">Due at Hours:</span>
                                            <span className={`font-medium ${item.severity === 'overdue' ? 'text-red-400' : 'text-white'}`}>
                                                {item.due_at_hours} hrs
                                            </span>
                                            {item.current_hours !== undefined && (
                                                <span className="text-xs text-white/30 ml-2">
                                                    (Curr: {item.current_hours})
                                                </span>
                                            )}
                                        </div>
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
