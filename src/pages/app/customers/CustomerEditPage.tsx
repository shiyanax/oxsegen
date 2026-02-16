import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { OceanCard, OceanButton, OceanPageHeader } from '../../../components/ocean'
import { ArrowLeft, Save, Loader2 } from 'lucide-react'
import { getCustomer, updateCustomer } from '../../../lib/api/customers'
import type { CustomerUpdate, CustomerGender } from '../../../types/customers'
import { toast } from 'react-hot-toast'

export function CustomerEditPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [formData, setFormData] = useState<CustomerUpdate>({})

    useEffect(() => {
        if (id) loadCustomer()
    }, [id])

    const loadCustomer = async () => {
        try {
            setLoading(true)
            const customer = await getCustomer(id!)
            setFormData({
                first_name: customer.first_name,
                last_name: customer.last_name,
                date_of_birth: customer.date_of_birth,
                gender: customer.gender,
                nationality: customer.nationality,
                email: customer.email,
                phone: customer.phone,
                address: customer.address,
                city: customer.city,
                country: customer.country,
                emergency_contact_name: customer.emergency_contact_name,
                emergency_contact_phone: customer.emergency_contact_phone,
                emergency_contact_relationship: customer.emergency_contact_relationship,
                notes: customer.notes
            })
        } catch (error: any) {
            toast.error(error.message || 'Failed to load customer')
            navigate('/app/customers')
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.first_name || !formData.last_name) {
            toast.error('First name and last name are required')
            return
        }

        try {
            setSaving(true)
            await updateCustomer(id!, formData)
            toast.success('Customer updated successfully!')
            navigate(`/app/customers/${id}`)
        } catch (error: any) {
            toast.error(error.message || 'Failed to update customer')
        } finally {
            setSaving(false)
        }
    }

    const updateField = (field: keyof CustomerUpdate, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value || null }))
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="space-y-6 max-w-4xl">
            {/* Header */}
            {/* Header */}
            <OceanPageHeader
                title="Edit Customer"
                description="Update customer information"
                backTo={`/app/customers/${id}`}
            />

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Personal Information */}
                <OceanCard className="p-6">
                    <h2 className="text-lg font-semibold text-white mb-4 pb-3 border-b border-white/5">
                        Personal Information
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-2">
                                First Name <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.first_name || ''}
                                onChange={(e) => updateField('first_name', e.target.value)}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/20"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-2">
                                Last Name <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.last_name || ''}
                                onChange={(e) => updateField('last_name', e.target.value)}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/20"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-2">Date of Birth</label>
                            <input
                                type="date"
                                value={formData.date_of_birth || ''}
                                onChange={(e) => updateField('date_of_birth', e.target.value)}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/20"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-2">Gender</label>
                            <select
                                value={formData.gender || ''}
                                onChange={(e) => updateField('gender', e.target.value as CustomerGender)}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/20"
                            >
                                <option value="">Select gender</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-2">Nationality</label>
                            <input
                                type="text"
                                value={formData.nationality || ''}
                                onChange={(e) => updateField('nationality', e.target.value)}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/20"
                            />
                        </div>
                    </div>
                </OceanCard>

                {/* Contact Information */}
                <OceanCard className="p-6">
                    <h2 className="text-lg font-semibold text-white mb-4 pb-3 border-b border-white/5">
                        Contact Information
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-2">Email</label>
                            <input
                                type="email"
                                value={formData.email || ''}
                                onChange={(e) => updateField('email', e.target.value)}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/20"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-2">Phone</label>
                            <input
                                type="tel"
                                value={formData.phone || ''}
                                onChange={(e) => updateField('phone', e.target.value)}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/20"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-white/70 mb-2">Address</label>
                            <input
                                type="text"
                                value={formData.address || ''}
                                onChange={(e) => updateField('address', e.target.value)}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/20"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-2">City</label>
                            <input
                                type="text"
                                value={formData.city || ''}
                                onChange={(e) => updateField('city', e.target.value)}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/20"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-2">Country</label>
                            <input
                                type="text"
                                value={formData.country || ''}
                                onChange={(e) => updateField('country', e.target.value)}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/20"
                            />
                        </div>
                    </div>
                </OceanCard>

                {/* Emergency Contact */}
                <OceanCard className="p-6">
                    <h2 className="text-lg font-semibold text-white mb-4 pb-3 border-b border-white/5">
                        Emergency Contact
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-2">Contact Name</label>
                            <input
                                type="text"
                                value={formData.emergency_contact_name || ''}
                                onChange={(e) => updateField('emergency_contact_name', e.target.value)}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/20"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-2">Contact Phone</label>
                            <input
                                type="tel"
                                value={formData.emergency_contact_phone || ''}
                                onChange={(e) => updateField('emergency_contact_phone', e.target.value)}
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/20"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/70 mb-2">Relationship</label>
                            <input
                                type="text"
                                value={formData.emergency_contact_relationship || ''}
                                onChange={(e) => updateField('emergency_contact_relationship', e.target.value)}
                                placeholder="e.g., Spouse, Parent, Friend"
                                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/20"
                            />
                        </div>
                    </div>
                </OceanCard>

                {/* Notes */}
                <OceanCard className="p-6">
                    <h2 className="text-lg font-semibold text-white mb-4 pb-3 border-b border-white/5">
                        Notes
                    </h2>
                    <textarea
                        value={formData.notes || ''}
                        onChange={(e) => updateField('notes', e.target.value)}
                        rows={4}
                        placeholder="Add any additional notes about this customer..."
                        className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/20 resize-none"
                    />
                </OceanCard>

                {/* Actions */}
                <div className="flex gap-3">
                    <OceanButton
                        type="button"
                        variant="secondary"
                        onClick={() => navigate(`/app/customers/${id}`)}
                        disabled={saving}
                    >
                        Cancel
                    </OceanButton>
                    <OceanButton type="submit" disabled={saving}>
                        {saving ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className="h-4 w-4 mr-2" />
                                Save Changes
                            </>
                        )}
                    </OceanButton>
                </div>
            </form>
        </div>
    )
}
