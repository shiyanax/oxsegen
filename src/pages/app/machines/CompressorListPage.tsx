
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { OceanButton, OceanCard, OceanBadge, OceanInput, OceanPageHeader, OceanEditButton } from '../../../components/ocean'
import { listCompressors } from '../../../lib/api/machines'
import type { Compressor } from '../../../types/machines'
import { Loader2, Plus, Gauge, Activity, Pencil } from 'lucide-react'

export default function CompressorListPage() {
    const navigate = useNavigate()
    const [loading, setLoading] = useState(true)
    const [compressors, setCompressors] = useState<Compressor[]>([])

    useEffect(() => {
        loadData()
    }, [])

    async function loadData() {
        setLoading(true)
        try {
            const data = await listCompressors()
            setCompressors(data)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Compressors"
                subtitle="Manage air and nitrox compressor systems"
                actions={
                    <OceanButton onClick={() => navigate('/app/machines/compressors/new')}>
                        <Plus className="size-4 mr-2" />
                        Add Compressor
                    </OceanButton>
                }
            />

            {loading ? (
                <div className="flex justify-center p-12">
                    <Loader2 className="size-8 animate-spin text-primary" />
                </div>
            ) : compressors.length === 0 ? (
                <div className="text-center p-12 bg-white/5 rounded-2xl border border-white/10">
                    <Gauge className="size-12 text-white/20 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-white">No Compressors</h3>
                    <p className="text-white/50 mb-6">Add your first compressor to start tracking maintenance.</p>
                    <OceanButton onClick={() => navigate('/app/machines/compressors/new')}>
                        <Plus className="size-4 mr-2" />
                        Add Compressor
                    </OceanButton>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {compressors.map((comp) => (
                        <OceanCard
                            key={comp.id}
                            className="p-0 overflow-hidden cursor-pointer hover:border-primary/40 transition-all group relative border-white/5"
                            onClick={() => navigate(`/app/machines/compressors/${comp.id}`)}
                        >
                            <div className="p-5">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="size-12 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                        <Gauge className="size-6" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <OceanEditButton
                                            iconOnly
                                            className="rounded-xl border-white/10 backdrop-blur-md"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                navigate(`/app/machines/compressors/${comp.id}/edit`);
                                            }}
                                            title="Edit Compressor"
                                        />
                                        <OceanBadge variant={comp.status === 'active' ? 'primary' : 'secondary'}>
                                            {comp.status}
                                        </OceanBadge>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <h3 className="text-xl font-bold text-white tracking-tight group-hover:text-primary transition-colors">{comp.name}</h3>
                                    <div className="flex items-center gap-2">
                                        <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] uppercase tracking-wider text-white/40 font-bold">{comp.model || 'Standard'}</span>
                                        <span className="text-xs text-white/30 font-medium capitalize">{comp.compressor_type}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="px-5 pb-5">
                                <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm group-hover:bg-white/8 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                                            <Activity className="size-4" />
                                        </div>
                                        <span className="text-sm font-semibold text-white/90">Run Hours</span>
                                    </div>
                                    <span className="font-mono text-lg font-bold text-primary">{comp.running_hours}</span>
                                </div>
                            </div>

                            <div className="h-1 w-full bg-gradient-to-r from-transparent via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        </OceanCard>
                    ))}
                </div>
            )}
        </div>
    )
}
