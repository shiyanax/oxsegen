import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { OceanCard, OceanButton, OceanPageHeader } from '../../../components/ocean'
import { Loader2, Plus, Edit, Trash2, MapPin } from 'lucide-react'
import { listDiveSites, deleteDiveSite, updateOnboardingState } from '../../../lib/api/setup'
import type { DiveSite } from '../../../types/setup'
import { toast } from 'react-hot-toast'

export function DiveSitesPage() {
    const navigate = useNavigate()
    const [sites, setSites] = useState<DiveSite[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadSites()
    }, [])

    const loadSites = async () => {
        try {
            setLoading(true)
            const data = await listDiveSites()
            setSites(data)
            if (data.length > 0) {
                await updateOnboardingState({ sites_done: true })
            }
        } catch (error: any) {
            toast.error(error.message || 'Failed to load dive sites')
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this dive site?')) return
        try {
            await deleteDiveSite(id)
            toast.success('Dive site deleted successfully')
            loadSites()
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete dive site')
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty) {
            case 'beginner': return 'bg-emerald-500/10 text-emerald-400'
            case 'intermediate': return 'bg-amber-500/10 text-amber-400'
            case 'advanced': return 'bg-red-500/10 text-red-400'
            default: return 'bg-white/10 text-white/40'
        }
    }

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Dive Sites"
                description="Manage your dive locations"
                actions={
                    <Link to="/app/setup/dive-sites/new">
                        <OceanButton>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Site
                        </OceanButton>
                    </Link>
                }
            />

            {sites.length === 0 ? (
                <OceanCard className="p-12 text-center">
                    <MapPin className="h-12 w-12 text-white/20 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">No dive sites yet</h3>
                    <p className="text-sm text-white/50 mb-4">Add your first dive site to get started</p>
                    <Link to="/app/setup/dive-sites/new">
                        <OceanButton>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Site
                        </OceanButton>
                    </Link>
                </OceanCard>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {sites.map((site) => (
                        <OceanCard key={site.id} className="p-5">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        <MapPin className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-white">{site.name}</h3>
                                        {site.island && (
                                            <p className="text-xs text-white/40">{site.island}, {site.atoll}</p>
                                        )}
                                    </div>
                                </div>
                                <span className={`px-2 py-0.5 rounded-full text-xs ${site.active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/10 text-white/40'}`}>
                                    {site.active ? 'Active' : 'Inactive'}
                                </span>
                            </div>

                            <div className="space-y-2 mb-4">
                                <div className="flex gap-2">
                                    <span className={`px-2 py-0.5 rounded-full text-xs capitalize ${getDifficultyColor(site.difficulty)}`}>
                                        {site.difficulty}
                                    </span>
                                    {site.max_depth_m && (
                                        <span className="px-2 py-0.5 rounded-full text-xs bg-white/10 text-white/60">
                                            {site.max_depth_m}m
                                        </span>
                                    )}
                                </div>
                                {site.notes && (
                                    <p className="text-xs text-white/40 line-clamp-2">{site.notes}</p>
                                )}
                            </div>

                            <div className="flex gap-2">
                                <Link to={`/app/setup/dive-sites/${site.id}/edit`} className="flex-1">
                                    <OceanButton
                                        variant="ghost"
                                        size="sm"
                                        className="w-full"
                                    >
                                        <Edit className="h-4 w-4 mr-1" />
                                        Edit
                                    </OceanButton>
                                </Link>
                                <OceanButton
                                    variant="ghost"
                                    size="sm"
                                    className="text-red-400 hover:text-red-300"
                                    onClick={() => handleDelete(site.id)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </OceanButton>
                            </div>
                        </OceanCard>
                    ))}
                </div>
            )}
        </div>
    )
}
