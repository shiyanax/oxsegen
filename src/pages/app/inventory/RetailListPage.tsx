
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase/client';
import { inventoryApi } from '../../../lib/api/inventory';
import { OceanButton, OceanCard, OceanBadge, OceanPageHeader } from '../../../components/ocean';
import { Plus, ShoppingBag, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { cn } from '../../../lib/utils/cn';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Loader2 } from 'lucide-react';
import type { RetailProduct } from '../../../types/inventory';
import { toastSuccess, toastError } from '../../../components/ui/Toast';
import { Modal } from '../../../components/ui/Modal';

export default function RetailListPage() {
    const [products, setProducts] = useState<RetailProduct[]>([]);
    const [loading, setLoading] = useState(true);

    // Modals
    const [newItemModal, setNewItemModal] = useState(false);
    const [adjustStockModal, setAdjustStockModal] = useState<{ open: boolean, product: RetailProduct | null }>({ open: false, product: null });

    // New Item Form
    const [newItem, setNewItem] = useState<Partial<RetailProduct>>({ category: 'Accessories', reorder_threshold: 5 });

    // Adjust Stock Form
    const [adjustment, setAdjustment] = useState({ quantity: 0, type: 'in' as 'in' | 'out', reference: '' });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const data = await inventoryApi.listProducts();
            setProducts(data);
            console.log(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await inventoryApi.createProduct(newItem);
            toastSuccess("Product added");
            setNewItemModal(false);
            setNewItem({ category: 'Accessories', reorder_threshold: 5 });
            loadData();
        } catch (err) {
            toastError("Failed to create product");
        }
    };

    const handleAdjust = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!adjustStockModal.product) return;
        try {
            await inventoryApi.adjustStock(
                adjustStockModal.product.id,
                adjustment.quantity,
                adjustment.type,
                adjustment.reference || 'Manual Adjustment'
            );
            toastSuccess("Stock adjusted");
            setAdjustStockModal({ open: false, product: null });
            setAdjustment({ quantity: 0, type: 'in', reference: '' });
            loadData();
        } catch (err) {
            toastError("Failed to adjust stock");
        }
    };

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Retail Inventory"
                description="Manage products, tracking, and stock levels"
                actions={<OceanButton onClick={() => setNewItemModal(true)}><Plus className="mr-2 h-4 w-4" /> Add Product</OceanButton>}
            />

            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="animate-spin text-primary size-8" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Desktop View Table Header - Hidden on Mobile */}
                    <div className="hidden lg:col-span-3 lg:grid lg:grid-cols-[2fr_1fr_1fr_1fr_120px] gap-4 px-6 py-3 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white/30">
                        <div>Product Details</div>
                        <div className="text-center">SKU / ID</div>
                        <div className="text-right">Price (Sell)</div>
                        <div className="text-center">Stock Level</div>
                        <div className="text-right">Actions</div>
                    </div>

                    {products.map(p => (
                        <OceanCard key={p.id} className="p-5 hover:border-primary/40 transition-all group relative overflow-hidden flex flex-col justify-between h-full">
                            <div className="space-y-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-white group-hover:text-primary transition-colors text-lg leading-tight mb-1 truncate">
                                            {p.name}
                                        </h3>
                                        <div className="text-xs text-white/40 font-medium uppercase tracking-tight">
                                            {p.category}
                                        </div>
                                    </div>
                                    <div className={cn(
                                        "px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-widest border",
                                        p.stock_quantity <= (p.reorder_threshold || 5)
                                            ? 'bg-red-500/10 text-red-500 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]'
                                            : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                                    )}>
                                        {p.stock_quantity} <span className="text-[10px] opacity-40 ml-1">Left</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                                        <div className="text-[9px] uppercase font-bold text-white/20 mb-1 tracking-widest">Pricing</div>
                                        <div className="text-lg font-mono font-bold text-white">${p.sell_price?.toFixed(2)}</div>
                                    </div>
                                    <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                                        <div className="text-[9px] uppercase font-bold text-white/20 mb-1 tracking-widest">SKU</div>
                                        <div className="text-sm font-mono text-white/60 truncate">{p.sku || 'N/A'}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 flex items-center justify-between pt-4 border-t border-white/5">
                                <div className="text-[10px] font-bold text-white/20 uppercase tracking-widest">
                                    Cost: ${p.cost_price?.toFixed(2)}
                                </div>
                                <OceanButton
                                    size="sm"
                                    variant="secondary"
                                    className="h-9 px-4 rounded-xl text-[11px] border-white/10"
                                    onClick={() => setAdjustStockModal({ open: true, product: p })}
                                >
                                    Adjust Stock
                                </OceanButton>
                            </div>
                        </OceanCard>
                    ))}

                    {products.length === 0 && (
                        <div className="col-span-full p-20 text-center border-2 border-dashed border-white/5 rounded-[2rem]">
                            <ShoppingBag className="size-16 text-white/5 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-white/40">No Products in Catalog</h3>
                            <p className="text-sm text-white/20 mb-8 max-w-xs mx-auto">Start building your retail list by adding your first product.</p>
                            <OceanButton onClick={() => setNewItemModal(true)}><Plus className="mr-2 h-4 w-4" /> Add Product</OceanButton>
                        </div>
                    )}
                </div>
            )}

            {/* NEW PRODUCT MODAL */}
            <Modal isOpen={newItemModal} onClose={() => setNewItemModal(false)} title="New Product">
                <form onSubmit={handleCreate} className="space-y-4">
                    <Input label="Name" required value={newItem.name || ''} onChange={e => setNewItem({ ...newItem, name: e.target.value })} />
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="SKU" required value={newItem.sku || ''} onChange={e => setNewItem({ ...newItem, sku: e.target.value })} />
                        <Input label="Category" value={newItem.category || ''} onChange={e => setNewItem({ ...newItem, category: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Cost Price" type="number" step="0.01" value={newItem.cost_price || 0} onChange={e => setNewItem({ ...newItem, cost_price: parseFloat(e.target.value) })} />
                        <Input label="Sell Price" type="number" step="0.01" value={newItem.sell_price || 0} onChange={e => setNewItem({ ...newItem, sell_price: parseFloat(e.target.value) })} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Initial Stock" type="number" value={newItem.stock_quantity || 0} onChange={e => setNewItem({ ...newItem, stock_quantity: parseInt(e.target.value) })} />
                        <Input label="Reorder Threshold" type="number" value={newItem.reorder_threshold || 5} onChange={e => setNewItem({ ...newItem, reorder_threshold: parseInt(e.target.value) })} />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <OceanButton variant="secondary" onClick={() => setNewItemModal(false)}>Cancel</OceanButton>
                        <OceanButton type="submit">Create Product</OceanButton>
                    </div>
                </form>
            </Modal>

            {/* ADJUST STOCK MODAL */}
            {adjustStockModal.open && adjustStockModal.product && (
                <Modal isOpen={adjustStockModal.open} onClose={() => setAdjustStockModal({ open: false, product: null })} title={`Adjust Stock: ${adjustStockModal.product.name}`}>
                    <form onSubmit={handleAdjust} className="space-y-4">
                        <div className="flex gap-4">
                            <button
                                type="button"
                                className={`flex-1 p-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${adjustment.type === 'in' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                                onClick={() => setAdjustment({ ...adjustment, type: 'in' })}
                            >
                                <ArrowDownLeft className="size-4" /> Stock In
                            </button>
                            <button
                                type="button"
                                className={`flex-1 p-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${adjustment.type === 'out' ? 'bg-red-500/20 border-red-500 text-red-400' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                                onClick={() => setAdjustment({ ...adjustment, type: 'out' })}
                            >
                                <ArrowUpRight className="size-4" /> Stock Out
                            </button>
                        </div>

                        <Input
                            label="Quantity"
                            type="number"
                            min="1"
                            required
                            value={adjustment.quantity || ''}
                            onChange={e => setAdjustment({ ...adjustment, quantity: parseInt(e.target.value) })}
                        />
                        <Input
                            label="Reason / Reference"
                            placeholder="e.g. Purchase Order #123 or Spoilage"
                            value={adjustment.reference}
                            onChange={e => setAdjustment({ ...adjustment, reference: e.target.value })}
                        />

                        <div className="pt-2 text-sm text-white/50">
                            Current Stock: {adjustStockModal.product.stock_quantity} <br />
                            New Stock: {adjustment.type === 'in' ? adjustStockModal.product.stock_quantity + (adjustment.quantity || 0) : adjustStockModal.product.stock_quantity - (adjustment.quantity || 0)}
                        </div>

                        <div className="flex justify-end gap-3 pt-4">
                            <OceanButton variant="secondary" onClick={() => setAdjustStockModal({ open: false, product: null })}>Cancel</OceanButton>
                            <OceanButton type="submit">Confirm Adjustment</OceanButton>
                        </div>
                    </form>
                </Modal>
            )}

        </div>
    );
}
