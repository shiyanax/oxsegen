
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { OceanButton, OceanCard, OceanBadge, OceanInput, OceanPageHeader, OceanEditButton } from '../../../components/ocean'
import { listBoats } from '../../../lib/api/machines'
import type { Boat } from '../../../types/machines'
import { Loader2, Ship, Activity, Anchor, Pencil } from 'lucide-react'

export default function BoatListPage() {
    const navigate = useNavigate()
    const [loading, setLoading] = useState(true)
    const [boats, setBoats] = useState<Boat[]>([])

    useEffect(() => {
        loadData()
    }, [])

    async function loadData() {
        setLoading(true)
        try {
            const data = await listBoats()
            setBoats(data)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Boats"
                subtitle="Track engine hours and maintenance schedules"
            />

            {loading ? (
                <div className="flex justify-center p-12">
                    <Loader2 className="size-8 animate-spin text-primary" />
                </div>
            ) : boats.length === 0 ? (
                <div className="text-center p-12 bg-white/5 rounded-2xl border border-white/10">
                    <Anchor className="size-12 text-white/20 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-white">No Boats Found</h3>
                    <p className="text-white/50 mb-6">Add boats in the Fleet Setup section first.</p>
                    <OceanButton onClick={() => navigate('/app/setup/fleet')}>
                        Go to Fleet
                    </OceanButton>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {boats.map((boat) => (
                        <OceanCard
                            key={boat.id}
                            className="p-0 overflow-hidden cursor-pointer hover:border-primary/40 transition-all group relative"
                            onClick={() => navigate(`/app/machines/boats/${boat.id}`)}
                        >
                            <div className="p-5">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="size-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                        <Ship className="size-6" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <OceanEditButton
                                            iconOnly
                                            className="rounded-xl border-white/5 shadow-inner"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                navigate(`/app/machines/fleet/${boat.id}/edit`);
                                            }}
                                            title="Edit Boat"
                                        />
                                        <OceanBadge variant={boat.status === 'active' ? 'primary' : 'secondary'}>
                                            {boat.status}
                                        </OceanBadge>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <h3 className="text-xl font-bold text-white tracking-tight group-hover:text-primary transition-colors">{boat.name}</h3>
                                    <p className="text-sm text-white/40 font-medium">{boat.registration_no || 'No Registration'}</p>
                                </div>
                            </div>

                            <div className="px-5 pb-5">
                                <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm group-hover:bg-white/8 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                                            <Activity className="size-4" />
                                        </div>
                                        <span className="text-sm font-semibold text-white/90">Engine Hours</span>
                                    </div>
                                    <span className="font-mono text-lg font-bold text-primary">{boat.engine_hours}</span>
                                </div>
                            </div>

                            <div className="h-1 w-full bg-gradient-to-r from-transparent via-blue-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        </OceanCard>
                    ))}
                </div>
            )}
        </div>
    )
}
