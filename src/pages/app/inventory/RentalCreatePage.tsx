
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { OceanButton, OceanPageHeader, OceanCard } from '../../../components/ocean';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { inventoryApi } from '../../../lib/api/inventory';
import { toastSuccess, toastError } from '../../../components/ui/Toast';
import { ArrowLeft, Save } from 'lucide-react';
import type { RentalItem, RentalCategory, RentalCondition } from '../../../types/inventory';

export default function RentalCreatePage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    // Form state
    const [formData, setFormData] = useState<Partial<RentalItem>>({
        category: 'bcd',
        condition: 'good',
        status: 'available',
        service_interval_days: 365,
        purchase_date: new Date().toISOString().split('T')[0]
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.brand || !formData.model || !formData.serial_number) {
            toastError("Brand, Model, and Serial Number are required.");
            return;
        }

        setLoading(true);
        try {
            // Calculate next service due
            let nextDue = null;
            if (formData.last_service_date && formData.service_interval_days) {
                const last = new Date(formData.last_service_date);
                last.setDate(last.getDate() + parseInt(formData.service_interval_days.toString()));
                nextDue = last.toISOString().split('T')[0];
            }

            await inventoryApi.createRental({
                ...formData,
                next_service_due: nextDue || undefined
            });
            toastSuccess("Rental item added");
            navigate('/app/inventory/rentals');
        } catch (err: any) {
            toastError("Failed to create item. Serial number might be duplicate.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-3xl mx-auto pb-20">
            <OceanPageHeader
                title="Add Rental Item"
                subtitle="Register new equipment into the rental fleet."
                backTo="/app/inventory/rentals"
            />

            <form onSubmit={handleSubmit}>
                <OceanCard className="p-6 space-y-6">

                    <h3 className="text-lg font-semibold text-white/80 border-b border-white/10 pb-2">Basic Info</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Select label="Category" name="category" value={formData.category} onChange={handleChange}>
                            <option value="bcd">BCD</option>
                            <option value="regulator">Regulator</option>
                            <option value="wetsuit">Wetsuit</option>
                            <option value="fins">Fins</option>
                            <option value="mask">Mask</option>
                            <option value="tank">Tank</option>
                            <option value="computer">Computer</option>
                            <option value="camera">Camera</option>
                            <option value="torch">Torch</option>
                            <option value="weight_belt">Weight Belt</option>
                            <option value="other">Other</option>
                        </Select>

                        <div className="grid grid-cols-2 gap-4">
                            <Input label="Brand" name="brand" placeholder="e.g. Scubapro" required value={formData.brand || ''} onChange={handleChange} />
                            <Input label="Model" name="model" placeholder="e.g. Level 2" required value={formData.model || ''} onChange={handleChange} />
                        </div>

                        <Input label="Serial Number" name="serial_number" placeholder="Unique S/N" required value={formData.serial_number || ''} onChange={handleChange} />

                        <div className="grid grid-cols-2 gap-4">
                            <Input label="Size" name="size" placeholder="e.g. M, 10, Regular" value={formData.size || ''} onChange={handleChange} />
                            <Input label="Color" name="color" placeholder="e.g. Black/Blue" value={formData.color || ''} onChange={handleChange} />
                        </div>
                    </div>

                    <h3 className="text-lg font-semibold text-white/80 border-b border-white/10 pb-2 pt-4">Status & Service</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="grid grid-cols-2 gap-4">
                            <Select label="Condition" name="condition" value={formData.condition} onChange={handleChange}>
                                <option value="new">New</option>
                                <option value="good">Good</option>
                                <option value="fair">Fair</option>
                                <option value="poor">Poor</option>
                            </Select>
                            <Select label="Status" name="status" value={formData.status} onChange={handleChange}>
                                <option value="available">Available</option>
                                <option value="assigned">Assigned</option>
                                <option value="in_service">In Service</option>
                                <option value="retired">Retired</option>
                            </Select>
                        </div>

                        <Input label="Purchase Date" type="date" name="purchase_date" value={formData.purchase_date || ''} onChange={handleChange} />

                        <div className="grid grid-cols-2 gap-4">
                            <Input label="Service Interval (Days)" type="number" name="service_interval_days" value={formData.service_interval_days || ''} onChange={handleChange} />
                            <Input label="Last Service Date" type="date" name="last_service_date" value={formData.last_service_date || ''} onChange={handleChange} />
                        </div>
                    </div>

                    <Input label="Notes" name="notes" placeholder="Optional notes about this item..." value={formData.notes || ''} onChange={handleChange} />

                    <div className="flex justify-end gap-3 pt-6 border-t border-white/10">
                        <OceanButton variant="secondary" type="button" onClick={() => navigate('/app/inventory/rentals')}>Cancel</OceanButton>
                        <OceanButton type="submit" disabled={loading} icon={Save}>
                            {loading ? 'Saving...' : 'Create Item'}
                        </OceanButton>
                    </div>

                </OceanCard>
            </form>
        </div>
    );
}
