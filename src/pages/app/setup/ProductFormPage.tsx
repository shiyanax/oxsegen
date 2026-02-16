
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { OceanPageHeader, OceanCard, OceanButton } from '../../../components/ocean'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { toast } from 'react-hot-toast'
import { createProduct, getProduct, updateProduct } from '../../../lib/api/setup'
import type { Product, CreateProductInput } from '../../../types/setup'
import { Loader2 } from 'lucide-react'

export default function ProductFormPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [product, setProduct] = useState<Product | null>(null)

    // Form State
    const [formData, setFormData] = useState<Partial<CreateProductInput>>({
        type: 'dive',
        active: true,
        tax_behavior: 'default',
    })

    useEffect(() => {
        if (id) {
            loadProduct(id)
        }
    }, [id])

    const loadProduct = async (productId: string) => {
        setLoading(true)
        try {
            // We need a getProduct API function. 
            // Looking at previous context, `listProducts`, `createProduct`, `updateProduct`, `deleteProduct` exist.
            // I'll assume getProduct exists or I might need to implement it / use list and find.
            // For now, let's assume I can fetch it. If not, I'll fallback to listing and finding.
            // Actually, checking standard patterns, usually there is a get. 
            // If strictly following the previous file, it used listProducts. 
            // I will try to import getProduct, if it fails I'll fix it.
            // Wait, looking at lines 7 in ProductsPage.tsx: listProducts, createProduct, updateProduct, deleteProduct, updateOnboardingState.
            // There is NO getProduct imported. I should probably check `src/lib/api/setup.ts` to see if it exists or add it.
            // For now, I'll implement a local fetch logic or add getProduct to api.
            // Let's check api file first? No, I'll write this and if getProduct is missing I'll add it.
            // To be safe, I'll implement a direct supabase call here if needed, but better to keep it in API.
            // I'll proceed assuming I will add `getProduct` to `src/lib/api/setup.ts` in the next step.
            const data = await getProduct(productId)
            setProduct(data)
            setFormData({
                type: data.type,
                name: data.name,
                description: data.description,
                sku: data.sku,
                duration_minutes: data.duration_minutes,
                capacity: data.capacity,
                price: data.price,
                tax_behavior: data.tax_behavior,
                active: data.active
            })
        } catch (error: any) {
            toast.error('Failed to load product')
            navigate('/app/setup/products')
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target

        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked
            setFormData(prev => ({ ...prev, [name]: checked }))
        } else if (name === 'price' || name === 'duration_minutes' || name === 'capacity') {
            setFormData(prev => ({ ...prev, [name]: value ? parseFloat(value) : undefined }))
        } else {
            setFormData(prev => ({ ...prev, [name]: value }))
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        try {
            // Validation
            if (!formData.name || formData.price === undefined || !formData.type) {
                toast.error('Please fill in required fields')
                return
            }

            const input: CreateProductInput = {
                type: formData.type as any,
                name: formData.name,
                description: formData.description,
                sku: formData.sku,
                duration_minutes: formData.duration_minutes,
                capacity: formData.capacity,
                price: formData.price,
                tax_behavior: formData.tax_behavior as any,
                active: formData.active ?? true
            }

            if (id) {
                await updateProduct(id, input)
                toast.success('Product updated')
            } else {
                await createProduct(input)
                toast.success('Product created')
            }
            navigate('/app/setup/products')
        } catch (error: any) {
            toast.error(error.message || 'Failed to save product')
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-primary size-8" /></div>

    return (
        <div className="max-w-3xl mx-auto space-y-6 pb-20">
            <OceanPageHeader
                title={id ? 'Edit Product' : 'Create Product'}
                subtitle={id ? `Editing ${product?.name}` : 'Add a new product to your catalog'}
                backTo="/app/setup/products"
            />

            <form onSubmit={handleSubmit}>
                <OceanCard className="p-6 space-y-6">
                    <h3 className="text-lg font-semibold text-white/80 border-b border-white/10 pb-2">Product Details</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Select
                            label="Product Type"
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                            required
                        >
                            <option value="dive">Dive</option>
                            <option value="course">Course</option>
                            <option value="rental">Rental</option>
                            <option value="retail">Retail</option>
                            <option value="room">Room</option>
                        </Select>

                        <div className="md:col-span-2">
                            <Input
                                label="Product Name"
                                name="name"
                                value={formData.name || ''}
                                onChange={handleChange}
                                required
                                placeholder="e.g. Open Water Course"
                            />
                        </div>

                        <Input
                            label="Price"
                            name="price"
                            type="number"
                            step="0.01"
                            min="0"
                            value={formData.price || ''}
                            onChange={handleChange}
                            required
                            placeholder="0.00"
                        />

                        <Input
                            label="SKU"
                            name="sku"
                            value={formData.sku || ''}
                            onChange={handleChange}
                            placeholder="Optional"
                        />

                        <Input
                            label="Duration (minutes)"
                            name="duration_minutes"
                            type="number"
                            min="1"
                            value={formData.duration_minutes || ''}
                            onChange={handleChange}
                            placeholder="Optional"
                        />

                        <Input
                            label="Capacity"
                            name="capacity"
                            type="number"
                            min="1"
                            value={formData.capacity || ''}
                            onChange={handleChange}
                            placeholder="Optional"
                        />

                        <Select
                            label="Tax Behavior"
                            name="tax_behavior"
                            value={formData.tax_behavior}
                            onChange={handleChange}
                        >
                            <option value="default">Standard (Taxed)</option>
                            <option value="tax_exempt">Tax Exempt</option>
                        </Select>
                    </div>

                    <div>
                        <label className="text-xs md:text-sm font-medium tracking-wide text-foreground/70 ml-1 mb-2 block">
                            Description
                        </label>
                        <textarea
                            name="description"
                            rows={4}
                            value={formData.description || ''}
                            onChange={handleChange}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-foreground transition-all focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 focus:bg-white/8 backdrop-blur-xl"
                            placeholder="Detailed description of the product..."
                        />
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                        <input
                            type="checkbox"
                            name="active"
                            id="active"
                            checked={formData.active}
                            onChange={handleChange}
                            className="rounded border-white/10 bg-white/5 text-primary focus:ring-primary/40 size-4"
                        />
                        <label htmlFor="active" className="text-sm text-white font-medium cursor-pointer">
                            Active Product
                        </label>
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t border-white/10">
                        <OceanButton
                            type="button"
                            variant="ghost"
                            onClick={() => navigate('/app/setup/products')}
                        >
                            Cancel
                        </OceanButton>
                        <OceanButton type="submit" isLoading={saving}>
                            {id ? 'Update Product' : 'Create Product'}
                        </OceanButton>
                    </div>
                </OceanCard>
            </form>
        </div>
    )
}
