import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { OceanCard, OceanButton, OceanPageHeader } from '../../../components/ocean'
import { Loader2, Plus, Edit, Trash2, Ship, Bus, Truck, Car } from 'lucide-react'
import { listVehicles, deleteVehicle, updateOnboardingState } from '../../../lib/api/setup'
import type { Vehicle } from '../../../types/setup'
import { toast } from 'react-hot-toast'

export default function FleetPage() {
    const [vehicles, setVehicles] = useState<Vehicle[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            setLoading(true)
            const data = await listVehicles()
            setVehicles(data)

            if (data.length > 0) {
                await updateOnboardingState({ fleet_done: true })
            }
        } catch (error: any) {
            toast.error(error.message || 'Failed to load fleet')
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this vehicle?')) return

        try {
            await deleteVehicle(id)
            toast.success('Vehicle deleted successfully')
            loadData()
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete vehicle')
        }
    }

    const getIcon = (type: string) => {
        switch (type) {
            case 'boat': return Ship;
            case 'bus': return Bus;
            case 'van': return Truck; // Close enough
            case 'truck': return Truck;
            case 'car': return Car;
            default: return Ship;
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Fleet"
                description="Manage your boats and vehicles"
                actions={
                    <Link to="/app/setup/fleet/new">
                        <OceanButton>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Vehicle
                        </OceanButton>
                    </Link>
                }
            />

            {vehicles.length === 0 ? (
                <OceanCard className="p-12 text-center">
                    <Ship className="h-12 w-12 text-white/20 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">No vehicles yet</h3>
                    <p className="text-sm text-white/50 mb-4">Add your first boat or vehicle to get started</p>
                    <Link to="/app/setup/fleet/new">
                        <OceanButton>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Vehicle
                        </OceanButton>
                    </Link>
                </OceanCard>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {vehicles.map((vehicle) => {
                        const Icon = getIcon(vehicle.type)
                        return (
                            <OceanCard key={vehicle.id} className="p-5">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-primary/10 rounded-lg">
                                            <Icon className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-white">{vehicle.name}</h3>
                                            <p className="text-xs text-white/40 capitalize">{vehicle.type} • {vehicle.registration_no || 'No Reg'}</p>
                                        </div>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded-full text-xs ${vehicle.active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/10 text-white/40'}`}>
                                        {vehicle.active ? 'Active' : 'Inactive'}
                                    </span>
                                </div>

                                <div className="space-y-2 mb-4">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-white/50">Capacity</span>
                                        <span className="text-white font-medium">{vehicle.capacity} people</span>
                                    </div>
                                    {vehicle.notes && (
                                        <p className="text-xs text-white/40 line-clamp-2">{vehicle.notes}</p>
                                    )}
                                </div>

                                <div className="flex gap-2">
                                    <Link to={`/app/setup/fleet/${vehicle.id}/edit`} className="flex-1">
                                        <OceanButton
                                            variant="ghost"
                                            size="sm"
                                            className="w-full"
                                        >
                                            <Edit className="h-4 w-4 mr-1" />
                                            Edit
                                        </OceanButton>
                                    </Link>
                                    <OceanButton
                                        variant="ghost"
                                        size="sm"
                                        className="text-red-400 hover:text-red-300"
                                        onClick={() => handleDelete(vehicle.id)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </OceanButton>
                                </div>
                            </OceanCard>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
