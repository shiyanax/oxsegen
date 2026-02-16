
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { OceanPageHeader, OceanCard, OceanButton, OceanInput } from '../../../components/ocean'
import { createCompressor, getCompressor, updateCompressor } from '../../../lib/api/machines'
import type { Compressor, CreateCompressorInput } from '../../../types/machines'
import { Loader2, ArrowLeft, Save } from 'lucide-react'
import { toast } from 'react-hot-toast'

export default function CompressorFormPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const isEdit = !!id

    const [loading, setLoading] = useState(false)
    const [initialLoading, setInitialLoading] = useState(isEdit)
    const [formData, setFormData] = useState<Partial<CreateCompressorInput>>({
        compressor_type: 'air',
        status: 'active',
        running_hours: 0,
        name: ''
    })

    useEffect(() => {
        if (isEdit && id) {
            loadCompressor()
        }
    }, [id])

    async function loadCompressor() {
        try {
            const data = await getCompressor(id!)
            setFormData(data)
        } catch (error) {
            toast.error('Failed to load compressor')
            navigate('/app/machines/compressors')
        } finally {
            setInitialLoading(false)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!formData.name) return toast.error('Name is required')

        setLoading(true)
        try {
            if (isEdit && id) {
                await updateCompressor(id, formData)
                toast.success('Compressor updated')
            } else {
                await createCompressor(formData as CreateCompressorInput)
                toast.success('Compressor created')
            }
            navigate('/app/machines/compressors')
        } catch (error) {
            toast.error('Failed to save')
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? parseFloat(value) : value
        }))
    }

    if (initialLoading) {
        return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" /></div>
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <OceanPageHeader
                title={isEdit ? 'Edit Compressor' : 'New Compressor'}
                backTo="/app/machines/compressors"
            />

            <OceanCard className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <OceanInput
                            label="Name"
                            name="name"
                            value={formData.name || ''}
                            onChange={handleChange}
                            required
                            placeholder="e.g. Bauer Primary"
                        />

                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-1">Type</label>
                            <select
                                name="compressor_type"
                                value={formData.compressor_type}
                                onChange={handleChange}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary/50"
                            >
                                <option value="air">Air</option>
                                <option value="nitrox">Nitrox</option>
                                <option value="backup">Backup</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        <OceanInput
                            label="Brand"
                            name="brand"
                            value={formData.brand || ''}
                            onChange={handleChange}
                            placeholder="e.g. Bauer"
                        />

                        <OceanInput
                            label="Model"
                            name="model"
                            value={formData.model || ''}
                            onChange={handleChange}
                        />

                        <OceanInput
                            label="Serial Number"
                            name="serial_number"
                            value={formData.serial_number || ''}
                            onChange={handleChange}
                        />

                        <OceanInput
                            label="Running Hours (Initial)"
                            name="running_hours"
                            type="number"
                            step="0.1"
                            value={formData.running_hours || 0}
                            onChange={handleChange}
                            description="Current hour meter reading"
                        />

                        <OceanInput
                            label="Location"
                            name="location"
                            value={formData.location || ''}
                            onChange={handleChange}
                            placeholder="e.g. Compressor Room"
                        />

                        <OceanInput
                            label="Install Date"
                            name="install_date"
                            type="date"
                            value={formData.install_date?.split('T')[0] || ''}
                            onChange={handleChange}
                        />

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-white/70 mb-1">Notes</label>
                            <textarea
                                name="notes"
                                value={formData.notes || ''}
                                onChange={handleChange}
                                rows={3}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary/50"
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3 border-t border-white/10">
                        <OceanButton type="button" variant="ghost" onClick={() => navigate('/app/machines/compressors')}>
                            Cancel
                        </OceanButton>
                        <OceanButton type="submit" disabled={loading}>
                            {loading && <Loader2 className="animate-spin mr-2 size-4" />}
                            <Save className="mr-2 size-4" />
                            Save Compressor
                        </OceanButton>
                    </div>
                </form>
            </OceanCard>
        </div>
    )
}
