import { useEffect, useState } from 'react'
import { OceanCard, OceanButton, OceanPageHeader } from '../../../components/ocean'
import { Loader2, Plus, Edit, Trash2, Package } from 'lucide-react'
import { listProducts, deleteProduct, updateOnboardingState } from '../../../lib/api/setup'
import type { Product } from '../../../types/setup'
import { toast } from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

export function ProductsPage() {
    const navigate = useNavigate()
    const [products, setProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(true)
    const [filterType, setFilterType] = useState<Product['type'] | 'all'>('all')

    useEffect(() => {
        loadProducts()
    }, [filterType])

    const loadProducts = async () => {
        try {
            setLoading(true)
            const data = await listProducts(filterType === 'all' ? undefined : filterType)
            setProducts(data)
            if (data.length > 0) {
                await updateOnboardingState({ products_done: true })
            }
        } catch (error: any) {
            toast.error(error.message || 'Failed to load products')
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this product?')) return
        try {
            await deleteProduct(id)
            toast.success('Product deleted successfully')
            loadProducts()
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete product')
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    const types: Array<{ value: Product['type'] | 'all', label: string }> = [
        { value: 'all', label: 'All' },
        { value: 'dive', label: 'Dives' },
        { value: 'course', label: 'Courses' },
        { value: 'rental', label: 'Rentals' },
        { value: 'retail', label: 'Retail' },
        { value: 'room', label: 'Rooms' }
    ]

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'dive': return 'bg-blue-500/10 text-blue-400'
            case 'course': return 'bg-purple-500/10 text-purple-400'
            case 'rental': return 'bg-amber-500/10 text-amber-400'
            case 'retail': return 'bg-emerald-500/10 text-emerald-400'
            case 'room': return 'bg-pink-500/10 text-pink-400'
            default: return 'bg-white/10 text-white/40'
        }
    }

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Products"
                description="Manage your services, courses, and rental items"
                actions={
                    <OceanButton icon={Plus} onClick={() => navigate('/app/setup/products/new')}>
                        New Product
                    </OceanButton>
                }
            />

            {/* Type Filter */}
            <div className="flex overflow-x-auto gap-2 pb-2 no-scrollbar">
                {types.map((type) => (
                    <button
                        key={type.value}
                        onClick={() => setFilterType(type.value)}
                        className={`px-4 py-2 rounded-xl font-medium text-sm whitespace-nowrap transition-all ${filterType === type.value
                            ? 'bg-primary/10 text-primary border border-primary/20'
                            : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/8 border border-white/10'
                            }`}
                    >
                        {type.label}
                    </button>
                ))}
            </div>

            {products.length === 0 ? (
                <OceanCard className="p-12 text-center">
                    <Package className="h-12 w-12 text-white/20 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">No products yet</h3>
                    <p className="text-sm text-white/50 mb-4">Add your first product to get started</p>
                    <OceanButton onClick={() => navigate('new')}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Product
                    </OceanButton>
                </OceanCard>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {products.map((product) => (
                        <OceanCard key={product.id} className="p-5">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        <Package className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-white">{product.name}</h3>
                                        <div className="flex gap-2 mt-1">
                                            <span className={`px-2 py-0.5 rounded-full text-xs capitalize ${getTypeColor(product.type)}`}>
                                                {product.type}
                                            </span>
                                            <span className={`px-2 py-0.5 rounded-full text-xs ${product.active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/10 text-white/40'}`}>
                                                {product.active ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2 mb-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-white/50">Price</span>
                                    <span className="text-white font-medium">${product.price.toFixed(2)}</span>
                                </div>
                                {product.duration_minutes && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-white/50">Duration</span>
                                        <span className="text-white font-medium">{product.duration_minutes} min</span>
                                    </div>
                                )}
                                {product.description && (
                                    <p className="text-xs text-white/40 line-clamp-2">{product.description}</p>
                                )}
                            </div>

                            <div className="flex gap-2">
                                <OceanButton
                                    variant="ghost"
                                    size="sm"
                                    className="flex-1"
                                    onClick={() => navigate(`${product.id}/edit`)}
                                >
                                    <Edit className="h-4 w-4 mr-1" />
                                    Edit
                                </OceanButton>
                                <OceanButton
                                    variant="ghost"
                                    size="sm"
                                    className="text-red-400 hover:text-red-300"
                                    onClick={() => handleDelete(product.id)}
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
