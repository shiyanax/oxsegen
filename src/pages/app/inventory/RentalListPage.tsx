
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase/client';
import { inventoryApi } from '../../../lib/api/inventory';
import { OceanButton, OceanCard, OceanBadge } from '../../../components/ocean';
import { Plus, Filter, Search, ShieldAlert, AlertTriangle } from 'lucide-react';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Loader2 } from 'lucide-react';
import type { RentalItem, RentalCategory, RentalStatus } from '../../../types/inventory';
import { format, differenceInDays } from 'date-fns';
import { useNavigate } from 'react-router-dom';

export default function RentalListPage() {
    const navigate = useNavigate();
    const [items, setItems] = useState<RentalItem[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState<RentalCategory | 'all'>('all');
    const [status, setStatus] = useState<RentalStatus | 'all'>('all');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const data = await inventoryApi.listRentals();
            setItems(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filtered = items.filter(i => {
        const matchSearch = i.brand.toLowerCase().includes(search.toLowerCase()) ||
            i.model.toLowerCase().includes(search.toLowerCase()) ||
            i.serial_number.toLowerCase().includes(search.toLowerCase());
        const matchCat = category === 'all' || i.category === category;
        const matchStat = status === 'all' || i.status === status;
        return matchSearch && matchCat && matchStat;
    });

    const getStatusVariant = (s: RentalStatus) => {
        switch (s) {
            case 'available': return 'success';
            case 'assigned': return 'primary';
            case 'in_service': return 'secondary';
            case 'retired': return 'destructive';
            case 'lost': return 'destructive';
            default: return 'secondary';
        }
    };

    const isOverdue = (item: RentalItem) => {
        if (!item.next_service_due) return false;
        return new Date(item.next_service_due) < new Date();
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                <div className="flex flex-wrap gap-2 w-full md:w-auto">
                    <Input
                        placeholder="Search brand, model, serial..."
                        className="w-full md:w-60"
                        icon={Search}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <Select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as any)}
                        className="w-full md:w-40"
                    >
                        <option value="all">All Categories</option>
                        <option value="bcd">BCD</option>
                        <option value="regulator">Regulator</option>
                        <option value="wetsuit">Wetsuit</option>
                        <option value="fins">Fins</option>
                        <option value="mask">Mask</option>
                        <option value="computer">Computer</option>
                        <option value="tank">Tank</option>
                        <option value="other">Other</option>
                    </Select>
                    <Select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as any)}
                        className="w-full md:w-40"
                    >
                        <option value="all">All Statuses</option>
                        <option value="available">Available</option>
                        <option value="assigned">Assigned</option>
                        <option value="in_service">In Service</option>
                        <option value="retired">Retired</option>
                        <option value="lost">Lost</option>
                    </Select>
                </div>
                <OceanButton icon={Plus} onClick={() => navigate('new')}>Add Item</OceanButton>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary size-8" /></div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filtered.map(item => (
                        <OceanCard key={item.id} className="p-4 hover:border-primary/30 transition-colors group cursor-pointer" onClick={() => navigate(item.id)}>
                            <div className="flex justify-between items-start mb-3">
                                <OceanBadge variant={getStatusVariant(item.status)} className="capitalize">
                                    {item.status.replace('_', ' ')}
                                </OceanBadge>
                                {isOverdue(item) && (
                                    <div className="flex items-center gap-1 text-xs font-bold text-red-500 bg-red-500/10 px-2 py-1 rounded">
                                        <ShieldAlert className="size-3" /> Overdue
                                    </div>
                                )}
                            </div>

                            <h3 className="font-semibold text-lg text-white group-hover:text-primary transition-colors">
                                {item.brand} {item.model}
                            </h3>
                            <div className="text-sm text-white/50 mb-4 font-mono">{item.serial_number}</div>

                            <div className="grid grid-cols-2 gap-y-2 text-sm text-white/70">
                                <div>Condition</div>
                                <div className="text-right capitalize text-white">{item.condition}</div>

                                <div>Size</div>
                                <div className="text-right text-white">{item.size || '-'}</div>

                                <div>Category</div>
                                <div className="text-right capitalize text-white">{item.category}</div>

                                <div>Last Service</div>
                                <div className="text-right text-white">{item.last_service_date ? format(new Date(item.last_service_date), 'MMM yyyy') : '-'}</div>
                            </div>
                        </OceanCard>
                    ))}
                    {filtered.length === 0 && (
                        <div className="col-span-full py-20 text-center text-white/40 border border-dashed border-white/10 rounded-xl">
                            No items found matching your filters.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
