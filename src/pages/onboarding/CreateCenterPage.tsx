import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { OceanCard, OceanInput, OceanButton, OceanLabel } from '../../components/ocean'
import { tenantApi } from '../../lib/api/tenant'
import { toast } from 'react-hot-toast'
import { Upload } from 'lucide-react'

export function CreateCenterPage() {
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: ''
    })
    const [file, setFile] = useState<File | null>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            // 1. Create Center
            const centerId = await tenantApi.createDiveCenter({
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                address: formData.address
            })

            // 2. Upload Document (if any)
            if (file) {
                await tenantApi.uploadCenterDocument(centerId, file, 'initial_license')
            }

            toast.success('Dive Center created successfully!')
            navigate('/pending')
        } catch (error: any) {
            console.error(error)
            toast.error(error.message || 'Failed to create dive center')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <OceanCard className="max-w-xl w-full p-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">Create Your Dive Center</h1>
                    <p className="text-white/60">Start your journey with Oxsegen by registering your business.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <OceanLabel htmlFor="name">Center Name (Required)</OceanLabel>
                        <OceanInput
                            id="name"
                            required
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g. Blue Hole Divers"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <OceanLabel htmlFor="email">Business Email</OceanLabel>
                            <OceanInput
                                id="email"
                                type="email"
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                placeholder="contact@bluehole.com"
                            />
                        </div>
                        <div className="space-y-2">
                            <OceanLabel htmlFor="phone">Phone Number</OceanLabel>
                            <OceanInput
                                id="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                placeholder="+1 234 567 890"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <OceanLabel htmlFor="address">Physical Address</OceanLabel>
                        <OceanInput
                            id="address"
                            value={formData.address}
                            onChange={e => setFormData({ ...formData, address: e.target.value })}
                            placeholder="123 Ocean Drive, Key Largo, FL"
                        />
                    </div>

                    <div className="space-y-2">
                        <OceanLabel>Business License / ID (Optional)</OceanLabel>
                        <div className="border border-dashed border-white/20 rounded-xl p-6 flex flex-col items-center justify-center bg-white/5 hover:bg-white/10 transition-colors cursor-pointer relative">
                            <input
                                type="file"
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                onChange={e => setFile(e.target.files?.[0] || null)}
                            />
                            <Upload className="h-8 w-8 text-white/40 mb-2" />
                            <span className="text-sm text-white/60">
                                {file ? file.name : "Click or drag to upload document"}
                            </span>
                        </div>
                    </div>

                    <OceanButton
                        type="submit"
                        variant="primary"
                        className="w-full h-12 text-lg"
                        isLoading={loading}
                    >
                        Register Dive Center
                    </OceanButton>
                </form>
            </OceanCard>
        </div>
    )
}
