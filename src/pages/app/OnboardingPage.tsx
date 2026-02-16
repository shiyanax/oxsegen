import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { OceanCard, OceanPageHeader } from '../../components/ocean'
import { CheckCircle, Circle, Loader2, Settings, Building2, Ship, MapPin, Calendar, Package } from 'lucide-react'
import { getSettingsBundle, ensureSetupDefaults } from '../../lib/api/setup'
import type { OnboardingState } from '../../types/setup'
import { toast } from 'react-hot-toast'

export function OnboardingPage() {
    const [loading, setLoading] = useState(true)
    const [state, setState] = useState<OnboardingState | null>(null)

    useEffect(() => {
        loadOnboardingState()
    }, [])

    const loadOnboardingState = async () => {
        try {
            setLoading(true)
            await ensureSetupDefaults()
            const bundle = await getSettingsBundle()
            setState(bundle.onboarding_state)
        } catch (error: any) {
            toast.error(error.message || 'Failed to load onboarding state')
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    const tasks = [
        {
            id: 'business_info',
            title: 'Business Profile',
            description: 'Add your dive center details and logo',
            done: state?.business_info_done || false,
            link: '/app/settings?tab=profile',
            icon: Building2
        },
        {
            id: 'settings',
            title: 'Currency & Units',
            description: 'Configure currency, tax, and measurement units',
            done: state?.settings_done || false,
            link: '/app/settings?tab=units',
            icon: Settings
        },
        {
            id: 'booking_rules',
            title: 'Booking Rules',
            description: 'Set booking policies and deposit rules',
            done: state?.booking_rules_done || false,
            link: '/app/settings?tab=booking',
            icon: Calendar
        },
        {
            id: 'defaults',
            title: 'Operation Defaults',
            description: 'Configure capacity and safety ratios',
            done: state?.defaults_done || false,
            link: '/app/settings?tab=defaults',
            icon: Settings
        },
        {
            id: 'boats',
            title: 'Add Boats',
            description: 'Create at least one boat',
            done: state?.boats_done || false,
            link: '/app/setup/boats',
            icon: Ship
        },
        {
            id: 'sites',
            title: 'Add Dive Sites',
            description: 'Create at least one dive site',
            done: state?.sites_done || false,
            link: '/app/setup/dive-sites',
            icon: MapPin
        },
        {
            id: 'templates',
            title: 'Trip Templates',
            description: 'Create trip templates (e.g., 2-tank morning)',
            done: state?.templates_done || false,
            link: '/app/setup/trip-templates',
            icon: Calendar
        },
        {
            id: 'products',
            title: 'Product Catalog',
            description: 'Add dives, courses, rentals, etc.',
            done: state?.products_done || false,
            link: '/app/setup/products',
            icon: Package
        }
    ]

    const completedCount = tasks.filter(t => t.done).length
    const progress = (completedCount / tasks.length) * 100

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <OceanPageHeader
                title="Getting Started"
                description="Complete these steps to set up your dive center"
            />

            {/* Progress Card */}
            <OceanCard className="p-6">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-lg font-semibold text-white">Setup Progress</h2>
                        <p className="text-sm text-white/50">{completedCount} of {tasks.length} completed</p>
                    </div>
                    <div className="text-3xl font-bold text-primary">{Math.round(progress)}%</div>
                </div>
                <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-primary to-primary/60 transition-all duration-500 rounded-full shadow-[0_0_15px_rgba(0,166,215,0.5)]"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </OceanCard>

            {/* Tasks Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tasks.map((task) => (
                    <Link key={task.id} to={task.link}>
                        <OceanCard className="p-5 hover:border-primary/30 transition-all group cursor-pointer">
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-xl ${task.done ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/5 text-white/40'}`}>
                                    <task.icon className="h-6 w-6" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-semibold text-white group-hover:text-primary transition-colors">
                                            {task.title}
                                        </h3>
                                        {task.done ? (
                                            <CheckCircle className="h-5 w-5 text-emerald-400 flex-shrink-0" />
                                        ) : (
                                            <Circle className="h-5 w-5 text-white/20 flex-shrink-0" />
                                        )}
                                    </div>
                                    <p className="text-sm text-white/50">{task.description}</p>
                                </div>
                            </div>
                        </OceanCard>
                    </Link>
                ))}
            </div>

            {state?.completed_at && (
                <OceanCard className="p-6 bg-emerald-500/10 border-emerald-500/20">
                    <div className="flex items-center gap-3">
                        <CheckCircle className="h-6 w-6 text-emerald-400" />
                        <div>
                            <h3 className="font-semibold text-emerald-400">Setup Complete!</h3>
                            <p className="text-sm text-white/60">
                                Completed on {new Date(state.completed_at).toLocaleDateString()}
                            </p>
                        </div>
                    </div>
                </OceanCard>
            )}
        </div>
    )
}
