// POSPage.tsx - Refactored for Mobile-First & Tablet UX
import { useState, useEffect } from 'react';
import { Search, ShoppingCart, User, Plus, Minus, Trash2, CreditCard, Banknote, Wallet, FileText, ChevronRight, X, ChevronUp, ChevronDown } from 'lucide-react';
import { OceanButton, OceanCard, OceanBadge, OceanInput, OceanLabel, OceanFilterTabs } from '../../../components/ocean';
import { listProducts } from '../../../lib/api/setup';
import { listCustomers } from '../../../lib/api/customers';
import { financeApi } from '../../../lib/api/finances';
import { toastSuccess, toastError } from '../../../components/ui/Toast';
import type { Product } from '../../../types/setup';
import type { Customer } from '../../../types/customers';
import { cn } from '../../../lib/utils/cn';

interface CartItem extends Product {
    quantity: number;
}

export default function POSPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [activeCategory, setActiveCategory] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);

    // Cart State
    const [cart, setCart] = useState<CartItem[]>([]);
    const [customer, setCustomer] = useState<Customer | null>(null);
    const [customerSearch, setCustomerSearch] = useState('');
    const [searchResults, setSearchResults] = useState<Customer[]>([]);
    const [isCheckout, setIsCheckout] = useState(false);
    const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const prods = await listProducts();
            setProducts(prods);

            const cats = Array.from(new Set(prods.map(p => p.type)));
            setCategories(['all', ...cats]);
        } catch (error) {
            toastError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleCustomerSearch = async (val: string) => {
        setCustomerSearch(val);
        if (val.length < 3) {
            setSearchResults([]);
            return;
        }
        try {
            const { customers } = await listCustomers({ search: val, limit: 5 });
            setSearchResults(customers);
        } catch (error) {
            console.error(error);
        }
    };

    const addToCart = (product: Product) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                return prev.map(item =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            return [...prev, { ...product, quantity: 1 }];
        });
    };

    const updateQuantity = (id: string, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = Math.max(0, item.quantity + delta);
                return { ...item, quantity: newQty };
            }
            return item;
        }).filter(item => item.quantity > 0));
    };

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.06; // Placeholder 6% tax
    const total = subtotal + tax;

    const handleCheckout = async (method: any) => {
        try {
            const invoiceData = {
                customer_id: customer?.id || null,
                source: 'pos' as const,
                status: 'paid' as const,
                currency: 'USD',
                subtotal,
                tax_total: tax,
                total,
                amount_paid: total,
                balance_due: 0
            };

            const items = cart.map(item => ({
                item_type: item.type as any,
                product_id: item.id,
                title: item.name,
                qty: item.quantity,
                unit_price: item.price,
                line_total: item.price * item.quantity
            }));

            const inv = await financeApi.createInvoice(invoiceData, items);

            await financeApi.addPayment({
                invoice_id: inv.id,
                payment_method: method,
                amount: total
            });

            toastSuccess("Invoice created and paid successfully!");
            setCart([]);
            setCustomer(null);
            setIsCheckout(false);
            setIsMobileCartOpen(false);
        } catch (error) {
            toastError(error);
        }
    };

    const filteredProducts = products.filter(p => {
        const matchesCat = activeCategory === 'all' || p.type === activeCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCat && matchesSearch;
    });

    return (
        <div className="flex flex-col lg:flex-row gap-6 h-full min-h-0 relative">

            {/* Left Column: Products (Scrollable Area) */}
            <div className="flex-1 flex flex-col min-w-0 h-full">
                {/* Search & Categories Header */}
                <div className="space-y-4 mb-6 shrink-0">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-white/30" />
                        <OceanInput
                            placeholder="Search products by name..."
                            className="pl-12 h-14 bg-white/5 border-white/10 text-lg rounded-2xl"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <OceanFilterTabs
                        tabs={categories.map(cat => ({ value: cat, label: cat }))}
                        activeTab={activeCategory}
                        onTabChange={setActiveCategory}
                    />
                </div>

                {/* Products Grid */}
                <div className="flex-1 overflow-y-auto pr-1">
                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 pb-32 lg:pb-8">
                        {filteredProducts.map(prod => (
                            <OceanCard
                                key={prod.id}
                                className="p-4 flex flex-col h-full cursor-pointer hover:border-primary/40 group active:scale-[0.98] transition-all relative overflow-hidden ring-offset-0 focus:ring-2 focus:ring-primary/60"
                                onClick={() => addToCart(prod)}
                            >
                                <div className="flex flex-col gap-3 h-full justify-between">
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-start">
                                            <OceanBadge variant="secondary" size="sm" className="capitalize">
                                                {prod.type}
                                            </OceanBadge>
                                            {cart.find(c => c.id === prod.id) && (
                                                <div className="size-6 rounded-full bg-primary text-black flex items-center justify-center text-[10px] font-bold">
                                                    {cart.find(c => c.id === prod.id)?.quantity}
                                                </div>
                                            )}
                                        </div>
                                        <h3 className="text-sm font-bold text-white/90 group-hover:text-primary transition-colors line-clamp-2 md:text-base">
                                            {prod.name}
                                        </h3>
                                    </div>
                                    <div className="flex items-center justify-between mt-2">
                                        <div className="text-primary font-mono font-bold text-lg md:text-xl">
                                            ${Number(prod.price).toFixed(2)}
                                        </div>
                                        <Plus className="size-5 text-white/20 group-hover:text-primary transition-colors" />
                                    </div>
                                </div>
                            </OceanCard>
                        ))}
                    </div>

                    {filteredProducts.length === 0 && !loading && (
                        <div className="flex flex-col items-center justify-center py-20 opacity-20">
                            <Search className="size-16 mb-4" />
                            <p className="text-xl font-bold">No products matched</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Right Column / Mobile Drawer Overlay */}
            <div
                className={cn(
                    "fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden transition-all duration-300",
                    isMobileCartOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
                onClick={() => setIsMobileCartOpen(false)}
            />

            {/* Cart Container (Drawer on Mobile, Panel on Desktop) */}
            <div className={cn(
                "fixed bottom-0 left-0 right-0 z-50 lg:static lg:z-0 lg:w-[420px] bg-[#1a202e] lg:bg-white/5 rounded-t-3xl lg:rounded-2xl border-t lg:border border-white/10 flex flex-col transition-all duration-500 lg:transition-none overflow-hidden h-[85vh] lg:h-full",
                isMobileCartOpen ? "translate-y-0" : "translate-y-[calc(100%-70px)] lg:translate-y-0"
            )}>
                {/* Mobile Handle / Desktop Toggle (Non-functional for now, just visual) */}
                <div
                    className="h-[70px] shrink-0 flex items-center justify-between px-6 lg:border-b border-white/5 cursor-pointer lg:cursor-default"
                    onClick={() => setIsMobileCartOpen(!isMobileCartOpen)}
                >
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center">
                            <ShoppingCart className="size-5 text-primary" />
                        </div>
                        <div>
                            <h3 className="font-bold text-white text-base">Cart Summary</h3>
                            <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">
                                {cart.length} unique items
                            </p>
                        </div>
                    </div>
                    {isMobileCartOpen ? <ChevronDown className="lg:hidden" /> : <ChevronUp className="lg:hidden" />}
                </div>

                <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                    {/* Customer Selection Refined */}
                    <div className="p-4 border-b border-white/10 shrink-0">
                        {!customer ? (
                            <div className="space-y-3">
                                <OceanLabel className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-bold">Link Customer</OceanLabel>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-white/30" />
                                    <OceanInput
                                        placeholder="Search name or group..."
                                        className="pl-10 h-10 text-xs bg-white/5"
                                        value={customerSearch}
                                        onChange={(e) => handleCustomerSearch(e.target.value)}
                                    />
                                    {searchResults.length > 0 && (
                                        <div className="absolute bottom-full lg:top-full left-0 right-0 mb-2 lg:mt-2 bg-[#1a202e] border border-white/10 rounded-2xl overflow-hidden z-[100] shadow-[0_30px_60px_rgba(0,0,0,0.8)] border-primary/20">
                                            {searchResults.map(c => (
                                                <button
                                                    key={c.id}
                                                    onClick={() => {
                                                        setCustomer(c);
                                                        setSearchResults([]);
                                                        setCustomerSearch('');
                                                    }}
                                                    className="w-full px-4 py-3 text-left hover:bg-primary/10 transition-colors border-b border-white/5 last:border-0 group"
                                                >
                                                    <div className="font-bold text-white text-sm group-hover:text-primary">{c.full_name}</div>
                                                    <div className="text-[10px] text-white/30">{c.email || c.phone || 'No contact info'}</div>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between bg-primary/10 border border-primary/20 rounded-2xl p-4 shadow-[inset_0_0_20px_rgba(0,166,215,0.05)]">
                                <div className="flex items-center gap-4">
                                    <div className="size-10 rounded-full bg-primary text-black flex items-center justify-center font-bold text-lg">
                                        {customer.full_name.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="font-bold text-white text-sm tracking-tight">{customer.full_name}</div>
                                        <div className="text-[10px] text-primary/60 font-medium flex items-center gap-1">
                                            <div className="size-1 rounded-full bg-primary" /> Active Participant
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setCustomer(null)}
                                    className="h-8 w-8 rounded-full hover:bg-red-400/10 flex items-center justify-center text-red-500 transition-all active:scale-90"
                                >
                                    <X className="size-4" />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Cart List Items Refined */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
                        {cart.map(item => (
                            <div key={item.id} className="flex gap-4 items-center group animate-in slide-in-from-right-4 duration-300">
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm font-bold text-white mb-0.5 truncate">{item.name}</div>
                                    <div className="text-[10px] text-white/30 font-mono">${Number(item.price).toFixed(2)} / unit</div>
                                </div>
                                <div className="flex items-center bg-white/5 rounded-xl border border-white/5 p-1 gap-1">
                                    <button
                                        onClick={() => updateQuantity(item.id, -1)}
                                        className="h-7 w-7 rounded-lg flex items-center justify-center hover:bg-white/10 hover:text-red-400 active:scale-90 transition-all"
                                    >
                                        <Minus className="size-3" />
                                    </button>
                                    <span className="w-6 text-center text-xs font-mono font-bold text-primary">{item.quantity}</span>
                                    <button
                                        onClick={() => updateQuantity(item.id, 1)}
                                        className="h-7 w-7 rounded-lg flex items-center justify-center hover:bg-white/10 hover:text-emerald-400 active:scale-90 transition-all"
                                    >
                                        <Plus className="size-3" />
                                    </button>
                                </div>
                                <div className="text-sm font-mono font-bold text-white w-20 text-right">
                                    ${(item.price * item.quantity).toFixed(2)}
                                </div>
                            </div>
                        ))}

                        {cart.length === 0 && (
                            <div className="h-full flex flex-col items-center justify-center text-white/5 py-12">
                                <ShoppingCart className="size-16 mb-4" />
                                <p className="text-sm font-bold uppercase tracking-[0.2em]">Add Items to start</p>
                            </div>
                        )}
                    </div>

                    {/* Checkout Footer (Sticky in Drawer) */}
                    <div className="p-6 bg-white/5 border-t border-white/10 space-y-6">
                        <div className="space-y-3">
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-white/30 uppercase tracking-widest font-bold">Subtotal</span>
                                <span className="text-white/60 font-mono">${subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-white/30 uppercase tracking-widest font-bold">VAT (6%)</span>
                                <span className="text-white/60 font-mono">${tax.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center text-white font-bold text-2xl pt-2">
                                <span className="tracking-tight">Total</span>
                                <span className="text-primary font-mono drop-shadow-[0_0_10px_rgba(0,166,215,0.4)]">
                                    ${total.toFixed(2)}
                                </span>
                            </div>
                        </div>

                        {!isCheckout ? (
                            <OceanButton
                                className="w-full h-14 text-base font-bold rounded-2xl shadow-[0_0_30px_rgba(0,166,215,0.2)]"
                                disabled={cart.length === 0}
                                onClick={() => setIsCheckout(true)}
                            >
                                Continue to Billing
                                <ChevronRight className="ml-2 size-5" />
                            </OceanButton>
                        ) : (
                            <div className="space-y-4 pt-2 animate-in fade-in slide-in-from-bottom-2">
                                <OceanLabel className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-bold">Settlement Method</OceanLabel>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => handleCheckout('cash')}
                                        className="h-20 rounded-2xl border border-white/5 bg-white/5 flex flex-col items-center justify-center gap-2 hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all active:scale-95 group"
                                    >
                                        <Banknote className="size-6 text-emerald-400 group-hover:scale-110 transition-transform" />
                                        <span className="text-xs font-bold text-white/60">Cash</span>
                                    </button>
                                    <button
                                        onClick={() => handleCheckout('card')}
                                        className="h-20 rounded-2xl border border-white/5 bg-white/5 flex flex-col items-center justify-center gap-2 hover:border-blue-500/30 hover:bg-blue-500/5 transition-all active:scale-95 group"
                                    >
                                        <CreditCard className="size-6 text-blue-400 group-hover:scale-110 transition-transform" />
                                        <span className="text-xs font-bold text-white/60">Card</span>
                                    </button>
                                    <button
                                        onClick={() => handleCheckout('wallet')}
                                        className="h-20 rounded-2xl border border-white/5 bg-white/5 flex flex-col items-center justify-center gap-2 hover:border-amber-500/30 hover:bg-amber-500/5 transition-all active:scale-95 group"
                                    >
                                        <Wallet className="size-6 text-amber-400 group-hover:scale-110 transition-transform" />
                                        <span className="text-xs font-bold text-white/60">Wallet</span>
                                    </button>
                                    <button
                                        onClick={() => setIsCheckout(false)}
                                        className="h-20 rounded-2xl border border-white/5 bg-white/5 flex flex-col items-center justify-center gap-2 hover:border-red-500/30 hover:bg-red-500/5 transition-all active:scale-95 group"
                                    >
                                        <Trash2 className="size-6 text-white/20 group-hover:text-red-500 transition-colors" />
                                        <span className="text-xs font-bold text-white/20">Back</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Sticky Mobile Fab Trigger (Hidden on Desktop) */}
            <div className="lg:hidden fixed bottom-6 right-6 z-40">
                <OceanButton
                    variant="primary"
                    className="h-14 px-6 rounded-2xl shadow-2xl flex items-center gap-3 active:scale-90"
                    onClick={() => setIsMobileCartOpen(true)}
                >
                    <ShoppingCart className="size-6" />
                    <span className="font-bold">{cart.length}</span>
                </OceanButton>
            </div>
        </div>
    );
}
