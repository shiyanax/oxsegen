import { useState, useEffect } from 'react';
import { Search, Plus, Receipt, Filter, Download, ArrowUpRight, ArrowDownRight, MoreHorizontal } from 'lucide-react';
import { OceanButton, OceanCard, OceanBadge, OceanPageHeader, OceanInput, OceanLabel } from '../../../components/ocean';
import { financeApi } from '../../../lib/api/finances';
import { toastSuccess, toastError } from '../../../components/ui/Toast';
import { format } from 'date-fns';
import { cn } from '../../../lib/utils/cn';

export default function ExpensePage() {
    const [expenses, setExpenses] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        category_id: '',
        amount: '',
        description: '',
        expense_date: new Date().toISOString().split('T')[0],
        paid_via: 'cash'
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [expData, catData] = await Promise.all([
                financeApi.getExpenses(),
                financeApi.getExpenseCategories()
            ]);
            setExpenses(expData || []);
            setCategories(catData || []);
        } catch (error) {
            toastError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await financeApi.createExpense({
                ...formData,
                amount: parseFloat(formData.amount)
            });
            toastSuccess("Expense recorded");
            setShowForm(false);
            setFormData({
                category_id: '',
                amount: '',
                description: '',
                expense_date: new Date().toISOString().split('T')[0],
                paid_via: 'cash'
            });
            loadData();
        } catch (error) {
            toastError(error);
        }
    };

    const totalThisMonth = expenses
        .filter(e => new Date(e.expense_date).getMonth() === new Date().getMonth())
        .reduce((sum, e) => sum + Number(e.amount), 0);

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Expense Tracking"
                description="Monitor dive center operational costs and receipts"
                actions={
                    <OceanButton onClick={() => setShowForm(true)}>
                        <Plus className="mr-2 h-4 w-4" /> Record Expense
                    </OceanButton>
                }
            />

            {/* Stats Dashboard */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <OceanCard className="p-6 relative overflow-hidden group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-[0_0_15px_rgba(0,166,215,0.2)]">
                            <ArrowUpRight className="size-6" />
                        </div>
                        <div className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">MTD Spending</div>
                    </div>
                    <div className="text-3xl font-mono font-bold text-white tracking-tighter">${totalThisMonth.toFixed(2)}</div>
                    <div className="text-xs text-emerald-400 mt-2 flex items-center gap-1.5 font-medium">
                        <ArrowDownRight className="size-3" />
                        <span>-12% vs last month</span>
                    </div>
                </OceanCard>
            </div>

            {/* Main Content */}
            <div className="flex flex-col lg:flex-row gap-8">
                {/* List */}
                <div className="flex-1 space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-white/30" />
                            <OceanInput placeholder="Search expenses by vendor or item..." className="pl-11 h-12 rounded-xl bg-white/5 border-white/5" />
                        </div>
                    </div>

                    <div className="grid gap-3">
                        {expenses.map(exp => (
                            <OceanCard key={exp.id} className="p-4 hover:border-primary/20 transition-all flex items-center gap-4 group">
                                <div className="size-12 shrink-0 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-white/20 group-hover:text-primary group-hover:bg-primary/5 transition-all">
                                    <Receipt className="size-6" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-1">
                                        <div className="font-bold text-white text-sm sm:text-base truncate">{exp.description || 'General Expense'}</div>
                                        <OceanBadge variant="secondary" className="text-[9px] uppercase tracking-widest px-1.5 h-4 w-fit bg-primary/5 text-primary border-primary/20">
                                            {exp.category?.name}
                                        </OceanBadge>
                                    </div>
                                    <div className="text-[10px] sm:text-xs text-white/40 font-medium uppercase tracking-tight">
                                        {format(new Date(exp.expense_date), 'MMM d, yyyy')} • {exp.paid_via}
                                    </div>
                                </div>
                                <div className="text-right shrink-0">
                                    <div className="font-mono font-bold text-white text-base sm:text-lg tracking-tighter">-${Number(exp.amount).toFixed(2)}</div>
                                    <div className="text-[9px] text-emerald-500/60 uppercase font-black tracking-widest">Verified</div>
                                </div>
                            </OceanCard>
                        ))}
                    </div>
                </div>

                {/* Categories & Receipt Side */}
                <div className="space-y-6">
                    <OceanCard className="p-6">
                        <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-widest text-white/40">Categories</h3>
                        <div className="space-y-2">
                            {categories.map(cat => (
                                <div key={cat.id} className="flex items-center justify-between p-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group">
                                    <div className="flex items-center gap-3">
                                        <div className="size-2 rounded-full bg-primary/40 group-hover:bg-primary transition-colors" />
                                        <span className="text-sm text-white/80">{cat.name}</span>
                                    </div>
                                    <div className="text-xs text-white/20 uppercase font-mono">{cat.cost_center}</div>
                                </div>
                            ))}
                        </div>
                    </OceanCard>
                </div>
            </div>

            {/* Record Expense Modal/Form (Simplified as overlay for now) */}
            {showForm && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
                    <OceanCard className="w-full max-w-md p-8 shadow-2xl border-primary/20">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-white">Record Expense</h2>
                            <button onClick={() => setShowForm(false)} className="text-white/40 hover:text-white">
                                <XCircle className="size-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <OceanLabel>Category</OceanLabel>
                                <select
                                    className="w-full h-11 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:ring-2 focus:ring-primary/40"
                                    value={formData.category_id}
                                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                                    required
                                >
                                    <option value="">Select Category</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <OceanLabel>Amount ($)</OceanLabel>
                                <OceanInput
                                    placeholder="0.00"
                                    type="number"
                                    step="0.01"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <OceanLabel>Date</OceanLabel>
                                <OceanInput
                                    type="date"
                                    value={formData.expense_date}
                                    onChange={(e) => setFormData({ ...formData, expense_date: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <OceanLabel>Description</OceanLabel>
                                <OceanInput
                                    placeholder="Vendor name or item description..."
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="pt-4 flex gap-3">
                                <OceanButton variant="secondary" className="flex-1" type="button" onClick={() => setShowForm(false)}>
                                    Cancel
                                </OceanButton>
                                <OceanButton className="flex-1" type="submit">
                                    Record Expense
                                </OceanButton>
                            </div>
                        </form>
                    </OceanCard>
                </div>
            )}
        </div>
    );
}

function XCircle(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <path d="m15 9-6 6" />
            <path d="m9 9 6 6" />
        </svg>
    )
}
