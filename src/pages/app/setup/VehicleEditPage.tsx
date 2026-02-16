
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { OceanCard, OceanButton, OceanPageHeader } from '../../../components/ocean';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Save, Loader2, RefreshCw } from 'lucide-react';
import { getVehicle, updateVehicle } from '../../../lib/api/setup';
import type { Vehicle } from '../../../types/setup';
import { toast } from 'react-hot-toast';

export default function VehicleEditPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [vehicle, setVehicle] = useState<Vehicle | null>(null);

    useEffect(() => {
        if (id) loadVehicle(id);
    }, [id]);

    const loadVehicle = async (vehicleId: string) => {
        try {
            setLoading(true);
            const data = await getVehicle(vehicleId);
            setVehicle(data);
        } catch (error) {
            toast.error('Vehicle not found');
            navigate('/app/setup/fleet');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!vehicle || !id) return;

        const formData = new FormData(e.currentTarget);
        const updates = {
            name: formData.get('name') as string,
            type: formData.get('type') as any,
            registration_no: formData.get('registration_no') as string || undefined,
            capacity: parseInt(formData.get('capacity') as string),
            active: formData.get('active') === 'on',
            notes: formData.get('notes') as string || undefined
        };

        try {
            setSaving(true);
            await updateVehicle(id, updates);
            toast.success('Vehicle updated successfully');
            navigate('/app/setup/fleet');
        } catch (error: any) {
            toast.error(error.message || 'Failed to update vehicle');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-primary size-8" /></div>;
    if (!vehicle) return null;

    return (
        <div className="space-y-6 max-w-3xl mx-auto">
            <OceanPageHeader
                title="Edit Vehicle"
                description={`Updating details for ${vehicle.name}`}
                backTo="/app/setup/fleet"
            />

            <OceanCard className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <Input
                            label="Name"
                            name="name"
                            required
                            defaultValue={vehicle.name}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Select
                                label="Type"
                                name="type"
                                defaultValue={vehicle.type}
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
                                defaultValue={vehicle.capacity}
                            />
                        </div>

                        <Input
                            label="Registration Number"
                            name="registration_no"
                            defaultValue={vehicle.registration_no || ''}
                        />
                    </div>

                    <div className="pt-2">
                        <label className="text-xs md:text-sm font-medium tracking-wide text-white/70 ml-1 mb-2 block">
                            Notes
                        </label>
                        <textarea
                            name="notes"
                            rows={3}
                            defaultValue={vehicle.notes || ''}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white/90 transition-all focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 focus:bg-white/8 backdrop-blur-xl resize-none"
                        />
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                        <input
                            type="checkbox"
                            name="active"
                            id="active"
                            defaultChecked={vehicle.active}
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
                            {saving ? <Loader2 className="animate-spin size-4 mr-2" /> : <RefreshCw className="size-4 mr-2" />}
                            Update Vehicle
                        </OceanButton>
                    </div>
                </form>
            </OceanCard>
        </div>
    );
}
