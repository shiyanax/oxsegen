import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OceanCard, OceanButton, OceanPageHeader } from '../../../components/ocean';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Loader2, Ship } from 'lucide-react';
import { createVehicle } from '../../../lib/api/setup';
import type { CreateVehicleInput } from '../../../types/setup';
import { toast } from 'react-hot-toast';

export default function VehicleCreatePage() {
    const navigate = useNavigate();
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);

        const input: CreateVehicleInput = {
            name: formData.get('name') as string,
            type: formData.get('type') as any,
            registration_no: formData.get('registration_no') as string || undefined,
            capacity: parseInt(formData.get('capacity') as string),
            active: formData.get('active') === 'on',
            notes: formData.get('notes') as string || undefined
        };

        try {
            setSaving(true);
            await createVehicle(input);
            toast.success('Vehicle created successfully');
            navigate('/app/setup/fleet');
        } catch (error: any) {
            toast.error(error.message || 'Failed to create vehicle');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6 max-w-3xl mx-auto">
            <OceanPageHeader
                title="Add Vehicle"
                description="Add a new boat or vehicle to your fleet"
                backTo="/app/setup/fleet"
            />

            <OceanCard className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <Input
                            label="Name"
                            name="name"
                            required
                            placeholder="e.g. Speedboat 1 or Van 1"
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Select
                                label="Type"
                                name="type"
                                defaultValue="boat"
                            >
                                <option value="boat">Boat</option>
                                <option value="van">Van</option>
                                <option value="bus">Bus</option>
                                <option value="car">Car</option>
                                <option value="truck">Truck</option>
                                <option value="other">Other</option>
                            </Select>

                            <Input
                                label="Capacity (people)"
                                name="capacity"
                                type="number"
                                min="1"
                                required
                                defaultValue={20}
                            />
                        </div>

                        <Input
                            label="Registration Number"
                            name="registration_no"
                            placeholder="Optional"
                        />
                    </div>

                    <div className="pt-2">
                        <label className="text-xs md:text-sm font-medium tracking-wide text-white/70 ml-1 mb-2 block">
                            Notes
                        </label>
                        <textarea
                            name="notes"
                            rows={3}
                            placeholder="Additional details..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white/90 transition-all focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 focus:bg-white/8 backdrop-blur-xl resize-none"
                        />
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                        <input
                            type="checkbox"
                            name="active"
                            id="active"
                            defaultChecked
                            className="rounded border-white/10 bg-white/5 text-primary focus:ring-primary/40 size-4"
                        />
                        <label htmlFor="active" className="text-sm text-white select-none cursor-pointer">Active</label>
                    </div>

                    <div className="pt-4 flex gap-3">
                        <OceanButton
                            type="button"
                            variant="secondary"
                            onClick={() => navigate('/app/setup/fleet')}
                            className="flex-1 md:flex-none"
                        >
                            Cancel
                        </OceanButton>
                        <OceanButton type="submit" disabled={saving} className="flex-1 md:flex-none md:w-40">
                            {saving ? <Loader2 className="animate-spin size-4 mr-2" /> : <Ship className="size-4 mr-2" />}
                            Create Vehicle
                        </OceanButton>
                    </div>
                </form>
            </OceanCard>
        </div>
    );
}
