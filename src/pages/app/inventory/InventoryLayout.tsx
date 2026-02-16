
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { OceanPageHeader } from '../../../components/ocean';
import { Package, Wrench, ShoppingBag } from 'lucide-react';

export default function InventoryLayout() {
    const location = useLocation();
    const navigate = useNavigate();

    const tabs = [
        { id: 'rentals', label: 'Rental Gear', icon: Package, path: '/app/inventory/rentals' },
        { id: 'service', label: 'Service Dashboard', icon: Wrench, path: '/app/inventory/service' },
        { id: 'retail', label: 'Retail Stock', icon: ShoppingBag, path: '/app/inventory/retail' },
    ];

    const currentTab = tabs.find(t => location.pathname.startsWith(t.path))?.id || 'rentals';

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Inventory & Equipment"
                subtitle="Manage rental fleet, service cycles, and retail stock."
            />

            <div className="flex border-b border-white/10">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => navigate(tab.path)}
                        className={`flex items-center gap-2 px-6 py-3 text-sm font-medium border-b-2 transition-colors ${currentTab === tab.id
                            ? 'border-primary text-primary'
                            : 'border-transparent text-white/60 hover:text-white'
                            }`}
                    >
                        <tab.icon className="size-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            <Outlet />
        </div>
    );
}
