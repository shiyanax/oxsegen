
import { useEffect, useState } from 'react'
import { cn } from '../../../lib/utils/cn'
import { OceanPageHeader, OceanCard, OceanButton, OceanBadge, OceanInput, OceanEditButton } from '../../../components/ocean'
import { listCylinders, createCylinder, updateCylinder, markCylinderVIP, markCylinderHydro } from '../../../lib/api/machines'
import type { Cylinder, CreateCylinderInput } from '../../../types/machines'
import { Loader2, Plus, Database, Droplets, CheckCircle, RefreshCw, Pencil } from 'lucide-react'
import { toast } from 'react-hot-toast'

export default function CylinderListPage() {
    const [loading, setLoading] = useState(true)
    const [cylinders, setCylinders] = useState<Cylinder[]>([])
    const [showForm, setShowForm] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)

    // Form state
    const [formData, setFormData] = useState<Partial<CreateCylinderInput>>({
        material: 'aluminum',
        valve_type: 'yoke',
        gas_rating: 'air',
        size_liters: 11.1,
        status: 'active'
    })

    useEffect(() => {
        loadData()
    }, [])

    async function loadData() {
        setLoading(true)
        try {
            const data = await listCylinders()
            setCylinders(data)
        } catch (error) {
            toast.error('Failed to load cylinders')
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            if (editingId) {
                await updateCylinder(editingId, formData)
                toast.success('Cylinder updated')
            } else {
                await createCylinder(formData as any)
                toast.success('Cylinder added')
            }
            setShowForm(false)
            setEditingId(null)
            setFormData({ material: 'aluminum', valve_type: 'yoke', gas_rating: 'air', size_liters: 11.1, status: 'active' })
            loadData()
        } catch (error) {
            toast.error('Operation failed')
        }
    }

    const handleAction = async (id: string, action: 'vip' | 'hydro') => {
        if (!confirm(`Mark ${action.toUpperCase()} as done for today?`)) return
        try {
            if (action === 'vip') await markCylinderVIP(id)
            else await markCylinderHydro(id)
            toast.success(`${action.toUpperCase()} updated`)
            loadData()
        } catch (error) {
            toast.error('Update failed')
        }
    }

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Cylinders"
                subtitle="Manage tank inventory and inspections"
                actions={
                    <OceanButton onClick={() => { setEditingId(null); setShowForm(true) }}>
                        <Plus className="size-4 mr-2" />
                        Add Cylinder
                    </OceanButton>
                }
            />

            {loading ? (
                <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" /></div>
            ) : cylinders.length === 0 ? (
                <div className="text-center p-12 bg-white/5 rounded-2xl border border-white/10">
                    <Database className="size-12 text-white/20 mx-auto mb-4" />
                    <p className="text-white/50">No cylinders tracked.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {cylinders.map(cyl => (
                        <OceanCard key={cyl.id} className="p-0 overflow-hidden group hover:border-primary/40 transition-all duration-300 relative">
                            <div className="p-5">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="size-12 rounded-2xl bg-white/5 border border-white/10 text-white/40 flex items-center justify-center group-hover:bg-primary/10 group-hover:text-primary group-hover:border-primary/20 transition-all duration-300">
                                        <Database className="size-6" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <OceanEditButton
                                            iconOnly
                                            className="rounded-xl border-white/5"
                                            onClick={() => { setEditingId(cyl.id); setFormData(cyl); setShowForm(true) }}
                                            title="Edit"
                                        />
                                        <OceanBadge variant={cyl.status === 'active' ? 'primary' : 'secondary'}>{cyl.status}</OceanBadge>
                                    </div>
                                </div>

                                <div className="space-y-1 mb-5">
                                    <h3 className="text-xl font-bold text-white tracking-tight">{cyl.serial_number}</h3>
                                    <p className="text-xs font-bold uppercase tracking-widest text-white/30 truncate">{cyl.size_liters}L {cyl.material} • {cyl.gas_rating}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-3 mb-6">
                                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                                        <span className="block text-[10px] uppercase tracking-widest text-white/30 font-bold">VIP Due</span>
                                        <span className={cn("text-xs font-mono font-bold", cyl.vip_next_due && new Date(cyl.vip_next_due) < new Date() ? 'text-red-400' : 'text-white/80')}>
                                            {cyl.vip_next_due ? new Date(cyl.vip_next_due).toLocaleDateString() : '—'}
                                        </span>
                                    </div>
                                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                                        <span className="block text-[10px] uppercase tracking-widest text-white/30 font-bold">Hydro Due</span>
                                        <span className={cn("text-xs font-mono font-bold", cyl.hydro_next_due && new Date(cyl.hydro_next_due) < new Date() ? 'text-red-400' : 'text-white/80')}>
                                            {cyl.hydro_next_due ? new Date(cyl.hydro_next_due).toLocaleDateString() : '—'}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <OceanButton
                                        variant="secondary"
                                        className="flex-1 h-10 text-xs gap-2 bg-primary/5 border-primary/10 text-primary hover:bg-primary/20"
                                        onClick={() => handleAction(cyl.id, 'vip')}
                                    >
                                        <CheckCircle className="size-3.5" />
                                        Mark VIP
                                    </OceanButton>
                                    <OceanButton
                                        variant="secondary"
                                        className="flex-1 h-10 text-xs gap-2 bg-blue-500/5 border-blue-500/10 text-blue-400 hover:bg-blue-500/20"
                                        onClick={() => handleAction(cyl.id, 'hydro')}
                                    >
                                        <RefreshCw className="size-3.5" />
                                        Mark Hydro
                                    </OceanButton>
                                </div>
                            </div>
                            <div className="h-1 w-full bg-gradient-to-r from-transparent via-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        </OceanCard>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-[#0c1222] border border-white/10 p-6 rounded-2xl w-full max-w-lg space-y-4 shadow-2xl overflow-y-auto max-h-[90vh]">
                        <h3 className="text-lg font-semibold text-white">{editingId ? 'Edit Cylinder' : 'New Cylinder'}</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <OceanInput label="Serial Number" value={formData.serial_number || ''} onChange={e => setFormData({ ...formData, serial_number: e.target.value })} required />
                            <div className="grid grid-cols-2 gap-4">
                                <OceanInput label="Size (L)" type="number" step="0.1" value={formData.size_liters || ''} onChange={e => setFormData({ ...formData, size_liters: parseFloat(e.target.value) })} />
                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-1">Material</label>
                                    <select className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white" value={formData.material} onChange={e => setFormData({ ...formData, material: e.target.value as any })}>
                                        <option value="aluminum">Aluminum</option>
                                        <option value="steel">Steel</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-1">Valve</label>
                                    <select className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white" value={formData.valve_type} onChange={e => setFormData({ ...formData, valve_type: e.target.value as any })}>
                                        <option value="din">DIN</option>
                                        <option value="yoke">Yoke</option>
                                        <option value="both">Pro/Convertible</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-1">Gas Rating</label>
                                    <select className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white" value={formData.gas_rating} onChange={e => setFormData({ ...formData, gas_rating: e.target.value as any })}>
                                        <option value="air">Air</option>
                                        <option value="nitrox_compatible">Nitrox Ready</option>
                                        <option value="oxygen_clean">O2 Clean</option>
                                    </select>
                                </div>
                            </div>
                            {/* Dates (optional for init) */}
                            <div className="grid grid-cols-2 gap-4">
                                <OceanInput label="Next VIP Due" type="date" value={formData.vip_next_due?.split('T')[0] || ''} onChange={e => setFormData({ ...formData, vip_next_due: e.target.value })} />
                                <OceanInput label="Next Hydro Due" type="date" value={formData.hydro_next_due?.split('T')[0] || ''} onChange={e => setFormData({ ...formData, hydro_next_due: e.target.value })} />
                            </div>

                            <div className="flex justify-end gap-2 pt-4">
                                <OceanButton type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</OceanButton>
                                <OceanButton type="submit">Save</OceanButton>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
