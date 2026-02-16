import { useEffect } from 'react'
import { setDocumentTitle } from '../lib/utils/seo'
import { Badge } from '../components/ui/Badge'
import { OceanPageHeader } from '../components/ocean'
import {
    TrendingUp,
    Calendar,
    Users,
    Package,
    Activity
} from 'lucide-react'

export function AppHome() {
    useEffect(() => {
        setDocumentTitle('Dashboard')
    }, [])

    const stats = [
        { label: 'Active Bookings', value: '12', icon: Calendar, trend: '+2' },
        { label: 'Total Divers', value: '1,284', icon: Users, trend: '+48' },
        { label: 'Equipment Out', value: '45', icon: Package, trend: '-3' },
        { label: 'Revenue (MTD)', value: '$12.4k', icon: TrendingUp, trend: '+15%' },
    ]

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            <OceanPageHeader
                title="Dashboard"
                description="Welcome back. Here's what's happening at your center today."
            />

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {stats.map((stat) => (
                    <div key={stat.label} className="glass-panel p-6 group hover:translate-y-[-2px] transition-all">
                        <div className="flex justify-between items-start mb-4">
                            <div className="size-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/5">
                                <stat.icon className="size-5 text-primary" />
                            </div>
                            <Badge variant={stat.trend.startsWith('+') ? 'success' : 'danger'}>
                                {stat.trend}
                            </Badge>
                        </div>
                        <p className="text-sm font-medium text-foreground/60">{stat.label}</p>
                        <p className="text-2xl font-bold mt-1">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Placeholder Content */}
            <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6">
                <div className="glass-panel-elevated p-8 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="size-16 bg-primary/10 rounded-full flex items-center justify-center mb-2">
                        <Activity className="size-8 text-primary animate-pulse" />
                    </div>
                    <h2 className="text-2xl font-bold">Module Coming Soon</h2>
                    <p className="text-foreground/60 max-w-sm">
                        Phase 1 will include real-time booking charts, instructor availability, and more.
                    </p>
                </div>

                <div className="glass-panel p-6 space-y-4">
                    <h3 className="font-bold border-b border-white/5 pb-4">Recent Activity</h3>
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="flex items-center space-x-4">
                            <div className="size-2 rounded-full bg-primary" />
                            <div className="flex-grow">
                                <div className="h-4 w-3/4 bg-white/5 rounded mb-2" />
                                <div className="h-3 w-1/2 bg-white/5 rounded opacity-50" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
