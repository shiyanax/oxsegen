import { useEffect } from 'react'
import { setDocumentTitle } from '../lib/utils/seo'
import {
    ShieldCheck,
    Building2,
    Settings,
    PieChart
} from 'lucide-react'

export function AdminHome() {
    useEffect(() => {
        setDocumentTitle('Platform Admin')
    }, [])

    const modules = [
        { title: 'Tenant Management', icon: Building2, desc: 'Manage dive center accounts and billing status.' },
        { title: 'Approval Queue', icon: ShieldCheck, desc: 'Review and approve new dive center registrations.' },
        { title: 'Platform Settings', icon: Settings, desc: 'Configure global system parameters and plans.' },
        { title: 'Analytics', icon: PieChart, desc: 'Monitor platform-wide revenue and growth metrics.' },
    ]

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Platform Governance</h1>
                <p className="text-foreground/60 mt-1">Global administrative controls for the Oxsegen Ecosystem.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {modules.map((module) => (
                    <div key={module.title} className="glass-panel p-8 group hover:border-primary/40 transition-all cursor-not-allowed opacity-80">
                        <div className="flex items-start justify-between mb-6">
                            <div className="size-12 bg-primary/20 rounded-xl flex items-center justify-center border border-primary/20">
                                <module.icon className="size-6 text-primary" />
                            </div>
                            <span className="text-[10px] bg-primary/10 text-primary border border-primary/20 rounded-full px-2 py-0.5 font-bold uppercase tracking-wider">
                                Admin Locked
                            </span>
                        </div>
                        <h2 className="text-xl font-bold mb-2">{module.title}</h2>
                        <p className="text-foreground/60 text-sm">{module.desc}</p>
                    </div>
                ))}
            </div>
        </div>
    )
}
