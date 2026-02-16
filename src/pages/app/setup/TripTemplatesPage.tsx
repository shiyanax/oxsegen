import { useEffect, useState } from 'react'
import { OceanButton, OceanCard, OceanBadge, OceanInput, OceanPageHeader, OceanEditButton } from '../../../components/ocean'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { Modal } from '../../../components/ui/Modal'
import { Loader2, Plus, Edit, Trash2, Calendar, Bus } from 'lucide-react'
import { listTripTemplates, createTripTemplate, updateTripTemplate, deleteTripTemplate, listVehicles, updateOnboardingState } from '../../../lib/api/setup'
import type { TripTemplate, CreateTripTemplateInput, Vehicle } from '../../../types/setup'
import { toast } from 'react-hot-toast'

export function TripTemplatesPage() {
    const [templates, setTemplates] = useState<TripTemplate[]>([])
    const [vehicles, setVehicles] = useState<Vehicle[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [editingTemplate, setEditingTemplate] = useState<TripTemplate | null>(null)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            setLoading(true)
            const [templatesData, vehiclesData] = await Promise.all([
                listTripTemplates(),
                listVehicles()
            ])
            setTemplates(templatesData)
            setVehicles(vehiclesData)
            if (templatesData.length > 0) {
                await updateOnboardingState({ templates_done: true })
            }
        } catch (error: any) {
            toast.error(error.message || 'Failed to load data')
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)

        const input: CreateTripTemplateInput = {
            name: formData.get('name') as string,
            start_time: formData.get('start_time') as string || undefined,
            end_time: formData.get('end_time') as string || undefined,
            default_capacity: formData.get('default_capacity') ? parseInt(formData.get('default_capacity') as string) : undefined,
            default_vehicle_id: formData.get('default_vehicle_id') as string || undefined,
            requires_transport: formData.get('requires_transport') === 'on',
            notes: formData.get('notes') as string || undefined,
            active: formData.get('active') === 'on'
        }

        try {
            setSaving(true)
            if (editingTemplate) {
                await updateTripTemplate(editingTemplate.id, input)
                toast.success('Trip template updated successfully')
            } else {
                await createTripTemplate(input)
                toast.success('Trip template created successfully')
            }
            setShowModal(false)
            setEditingTemplate(null)
            loadData()
        } catch (error: any) {
            toast.error(error.message || 'Failed to save trip template')
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this trip template?')) return
        try {
            await deleteTripTemplate(id)
            toast.success('Trip template deleted successfully')
            loadData()
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete trip template')
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Trip Templates"
                description="Save time by creating reusable trip configurations"
                actions={
                    <OceanButton icon={Plus} onClick={() => { setEditingTemplate(null); setShowModal(true); }}>
                        New Template
                    </OceanButton>
                }
            />

            {templates.length === 0 ? (
                <OceanCard className="p-12 text-center">
                    <Calendar className="h-12 w-12 text-white/20 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">No trip templates yet</h3>
                    <p className="text-sm text-white/50 mb-4">Add your first trip template to get started</p>
                    <OceanButton onClick={() => setShowModal(true)}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Template
                    </OceanButton>
                </OceanCard>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {templates.map((template) => (
                        <OceanCard key={template.id} className="p-5">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        <Calendar className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-white">{template.name}</h3>
                                        {template.start_time && (
                                            <p className="text-xs text-white/40">{template.start_time} - {template.end_time}</p>
                                        )}
                                    </div>
                                </div>
                                <span className={`px - 2 py - 0.5 rounded - full text - xs ${template.active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/10 text-white/40'} `}>
                                    {template.active ? 'Active' : 'Inactive'}
                                </span>
                            </div>

                            <div className="space-y-2 mb-4">
                                {template.default_capacity && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-white/50">Capacity</span>
                                        <span className="text-white font-medium">{template.default_capacity} people</span>
                                    </div>
                                )}
                                {template.notes && (
                                    <p className="text-xs text-white/40 line-clamp-2">{template.notes}</p>
                                )}
                            </div>

                            <div className="flex gap-2">
                                <OceanEditButton
                                    size="sm"
                                    className="flex-1"
                                    onClick={() => { setEditingTemplate(template); setShowModal(true) }}
                                />
                                <OceanButton
                                    variant="ghost"
                                    size="sm"
                                    className="text-red-400 hover:text-red-300"
                                    onClick={() => handleDelete(template.id)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </OceanButton>
                            </div>
                        </OceanCard>
                    ))}
                </div>
            )}

            <Modal
                isOpen={showModal}
                onClose={() => { setShowModal(false); setEditingTemplate(null) }}
                title={editingTemplate ? 'Edit Trip Template' : 'Add Trip Template'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Template Name"
                        name="name"
                        required
                        defaultValue={editingTemplate?.name || ''}
                        placeholder="e.g., 2-Tank Morning Dive"
                    />
                    <div className="grid grid-cols-2 gap-3">
                        <Input
                            label="Start Time"
                            name="start_time"
                            type="time"
                            defaultValue={editingTemplate?.start_time || ''}
                        />
                        <Input
                            label="End Time"
                            name="end_time"
                            type="time"
                            defaultValue={editingTemplate?.end_time || ''}
                        />
                    </div>
                    <Input
                        label="Default Capacity"
                        name="default_capacity"
                        type="number"
                        min="1"
                        defaultValue={editingTemplate?.default_capacity || ''}
                    />
                    <Select
                        label="Default Transport"
                        name="default_vehicle_id"
                        defaultValue={editingTemplate?.default_vehicle_id || ''}
                    >
                        <option value="">No default transport</option>
                        {vehicles.map((v) => (
                            <option key={v.id} value={v.id} className="capitalize">
                                {v.name} ({v.type})
                            </option>
                        ))}
                    </Select>
                    <div>
                        <label className="text-xs md:text-sm font-medium tracking-wide text-foreground/70 ml-1 mb-2 block">
                            Notes
                        </label>
                        <textarea
                            name="notes"
                            rows={3}
                            defaultValue={editingTemplate?.notes || ''}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-foreground transition-all focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 focus:bg-white/8 backdrop-blur-xl"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            name="requires_transport"
                            id="requires_transport"
                            defaultChecked={editingTemplate?.requires_transport ?? true}
                            className="rounded border-white/10 bg-white/5 text-primary focus:ring-primary/40"
                        />
                        <label htmlFor="requires_transport" className="text-sm text-white">Requires Transport</label>
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            name="active"
                            id="active"
                            defaultChecked={editingTemplate?.active ?? true}
                            className="rounded border-white/10 bg-white/5 text-primary focus:ring-primary/40"
                        />
                        <label htmlFor="active" className="text-sm text-white">Active</label>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <OceanButton
                            type="button"
                            variant="ghost"
                            className="flex-1"
                            onClick={() => { setShowModal(false); setEditingTemplate(null) }}
                        >
                            Cancel
                        </OceanButton>
                        <OceanButton type="submit" className="flex-1" isLoading={saving}>
                            {editingTemplate ? 'Update' : 'Create'}
                        </OceanButton>
                    </div>
                </form>
            </Modal>
        </div>
    )
}
