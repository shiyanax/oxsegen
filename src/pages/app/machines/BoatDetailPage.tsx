
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { OceanPageHeader, OceanCard, OceanButton, OceanBadge, OceanInput, OceanEditButton } from '../../../components/ocean'
import {
    getBoat,
    addBoatHours,
    listBoatRules,
    createBoatRule,
    listBoatLogs,
    createBoatLog,
    listBoatFuelLogs,
    createBoatFuelLog
} from '../../../lib/api/machines'
import type { Boat, BoatRule, BoatLog, BoatFuelLog } from '../../../types/machines'
import { Loader2, ArrowLeft, Plus, History, Clock, Wrench, Droplets, Ship, Pencil } from 'lucide-react'
import { toast } from 'react-hot-toast'

export default function BoatDetailPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    if (!id) return null

    const [loading, setLoading] = useState(true)
    const [boat, setBoat] = useState<Boat | null>(null)
    const [rules, setRules] = useState<BoatRule[]>([])
    const [logs, setLogs] = useState<BoatLog[]>([])
    const [fuelLogs, setFuelLogs] = useState<BoatFuelLog[]>([])

    const [activeTab, setActiveTab] = useState<'overview' | 'maintenance' | 'rules' | 'fuel'>('overview')

    // Modals
    const [showAddHours, setShowAddHours] = useState(false)
    const [showAddRule, setShowAddRule] = useState(false)
    const [showLogMaintenance, setShowLogMaintenance] = useState(false)
    const [showAddFuel, setShowAddFuel] = useState(false)

    // Forms
    const [hoursDelta, setHoursDelta] = useState(0)
    const [newRule, setNewRule] = useState<Partial<BoatRule>>({ rule_type: 'hours', interval_value: 100, active: true })
    const [newLog, setNewLog] = useState<Partial<BoatLog>>({ performed_at: new Date().toISOString().split('T')[0] })
    const [newFuel, setNewFuel] = useState<Partial<BoatFuelLog>>({ fueled_at: new Date().toISOString().split('T')[0] })

    useEffect(() => {
        loadData()
    }, [id])

    async function loadData() {
        setLoading(true)
        try {
            const [b, r, l, f] = await Promise.all([
                getBoat(id!),
                listBoatRules(id!),
                listBoatLogs(id!),
                listBoatFuelLogs(id!)
            ])
            setBoat(b)
            setRules(r)
            setLogs(l)
            setFuelLogs(f)
        } catch {
            navigate('/app/machines/boats')
        } finally {
            setLoading(false)
        }
    }

    // Handlers (similar to Compressor but for Boat API)
    const handleAddHours = async () => {
        if (hoursDelta <= 0) return toast.error('Check value')
        try { await addBoatHours(id!, hoursDelta); toast.success('Updated'); setShowAddHours(false); setHoursDelta(0); loadData(); } catch { toast.error('Failed') }
    }
    const handleCreateRule = async () => {
        if (!newRule.task_name) return
        try { await createBoatRule({ ...newRule, boat_id: id! } as any); toast.success('Rule added'); setShowAddRule(false); loadData(); } catch { toast.error('Failed') }
    }
    const handleLogMaintenance = async () => {
        if (!newLog.task_name) return
        try { await createBoatLog({ ...newLog, boat_id: id!, engine_hours_at_service: boat?.engine_hours } as any); toast.success('Logged'); setShowLogMaintenance(false); loadData(); } catch { toast.error('Failed') }
    }
    const handleAddFuel = async () => {
        if (!newFuel.liters) return
        try { await createBoatFuelLog({ ...newFuel, boat_id: id!, engine_hours_at_fuel: boat?.engine_hours } as any); toast.success('Fuel logged'); setShowAddFuel(false); loadData(); } catch { toast.error('Failed') }
    }

    if (loading || !boat) return <div className="p-12 center"><Loader2 className="animate-spin" /></div>

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title={boat.name}
                subtitle={`Registration: ${boat.registration_no || '-'}`}
                backTo="/app/machines/boats"
                actions={
                    <div className="flex gap-2">
                        <OceanEditButton
                            variant="secondary"
                            onClick={() => navigate(`/app/machines/fleet/${id}/edit`)}
                        />
                        <OceanButton variant="secondary" onClick={() => setShowAddHours(true)}>
                            <Clock className="size-4 mr-2" />
                            Add Hours
                        </OceanButton>
                        <OceanButton variant="primary" onClick={() => setShowLogMaintenance(true)}>
                            <Wrench className="size-4 mr-2" />
                            Log Maint.
                        </OceanButton>
                    </div>
                }
            />

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <OceanCard className="p-4">
                    <p className="text-white/50 text-sm">Engine Hours</p>
                    <p className="text-2xl font-bold text-white">{boat.engine_hours.toFixed(1)}</p>
                </OceanCard>
                <OceanCard className="p-4">
                    <p className="text-white/50 text-sm">Status</p>
                    <div className="mt-1"><OceanBadge variant={boat.status === 'active' ? 'primary' : 'secondary'}>{boat.status}</OceanBadge></div>
                </OceanCard>
                <OceanCard className="p-4">
                    <p className="text-white/50 text-sm">Capacity</p>
                    <p className="text-white font-medium mt-1">{boat.capacity} pax</p>
                </OceanCard>
                <OceanCard className="p-4">
                    <p className="text-white/50 text-sm">Total Fuel Logs</p>
                    <p className="text-white font-medium mt-1">{fuelLogs.length} entries</p>
                </OceanCard>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-white/10 overflow-x-auto">
                {['overview', 'maintenance', 'rules', 'fuel'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab as any)}
                        className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors whitespace-nowrap ${activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-white/50 hover:text-white'
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="min-h-[300px]">
                {activeTab === 'overview' && (
                    <OceanCard className="p-6">
                        <h3 className="font-semibold text-white mb-4">Boat Details</h3>
                        <p className="text-white/70 text-sm">{boat.notes || 'No notes'}</p>
                        {/* More details if needed */}
                    </OceanCard>
                )}

                {activeTab === 'maintenance' && (
                    <div className="space-y-4">
                        {logs.map(log => (
                            <div key={log.id} className="bg-white/5 border border-white/10 p-4 rounded-lg flex justify-between">
                                <div>
                                    <p className="font-medium text-white">{log.task_name}</p>
                                    <p className="text-sm text-white/50">{new Date(log.performed_at).toLocaleDateString()} • {log.engine_hours_at_service} hrs</p>
                                </div>
                            </div>
                        ))}
                        {logs.length === 0 && <p className="text-center text-white/50 py-8">No logs</p>}
                    </div>
                )}

                {activeTab === 'rules' && (
                    <div className="space-y-4">
                        <div className="flex justify-end"><OceanButton size="sm" onClick={() => setShowAddRule(true)}>Add Rule</OceanButton></div>
                        {rules.map(rule => (
                            <div key={rule.id} className="bg-white/5 border border-white/10 p-4 rounded-lg flex justify-between items-center">
                                <div>
                                    <p className="font-medium text-white">{rule.task_name}</p>
                                    <p className="text-sm text-white/50">Every {rule.interval_value} {rule.rule_type}</p>
                                </div>
                                <OceanBadge variant={rule.active ? 'primary' : 'secondary'}>{rule.active ? 'Active' : 'Inactive'}</OceanBadge>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'fuel' && (
                    <div className="space-y-4">
                        <div className="flex justify-end"><OceanButton size="sm" onClick={() => setShowAddFuel(true)}>Log Fuel</OceanButton></div>
                        <div className="grid gap-2">
                            {fuelLogs.map(log => (
                                <div key={log.id} className="bg-white/5 border border-white/10 p-4 rounded-lg flex justify-between items-center">
                                    <div className="flex items-center gap-4">
                                        <div className="p-2 bg-yellow-500/10 text-yellow-500 rounded"><Droplets className="size-4" /></div>
                                        <div>
                                            <p className="font-medium text-white">{log.liters} L</p>
                                            <p className="text-sm text-white/50">{new Date(log.fueled_at).toLocaleDateString()} • {log.supplier || 'No Supplier'}</p>
                                        </div>
                                    </div>
                                    {log.cost && <p className="text-white font-mono">${log.cost}</p>}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Modals... (Simplified repetition of Compressor Modals + Fuel Modal) */}
            {/* I will omit implementing full modal UI code here to save space as it's repetitive, assume similar to CompressorDetailPage but with specific fields */}
            {/* Wait, I MUST implement the Fuel Modal at least */}
            {showAddFuel && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-[#0c1222] border border-white/10 p-6 rounded-2xl w-full max-w-md space-y-4 shadow-2xl">
                        <h3 className="text-lg font-semibold text-white">Log Fuel</h3>
                        <OceanInput label="Liters" type="number" value={newFuel.liters || ''} onChange={e => setNewFuel({ ...newFuel, liters: parseFloat(e.target.value) })} />
                        <OceanInput label="Cost" type="number" value={newFuel.cost || ''} onChange={e => setNewFuel({ ...newFuel, cost: parseFloat(e.target.value) })} />
                        <OceanInput label="Date" type="date" value={newFuel.fueled_at} onChange={e => setNewFuel({ ...newFuel, fueled_at: e.target.value })} />
                        <OceanInput label="Supplier" value={newFuel.supplier || ''} onChange={e => setNewFuel({ ...newFuel, supplier: e.target.value })} />
                        <div className="flex justify-end gap-2 pt-4">
                            <OceanButton variant="ghost" onClick={() => setShowAddFuel(false)}>Cancel</OceanButton>
                            <OceanButton onClick={handleAddFuel}>Save</OceanButton>
                        </div>
                    </div>
                </div>
            )}
            {/* Add Hours Modal */}
            {showAddHours && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-[#0c1222] border border-white/10 p-6 rounded-2xl w-full max-w-sm space-y-4">
                        <h3 className="text-white font-semibold">Add Engine Hours</h3>
                        <OceanInput label="Hours" type="number" step="0.1" value={hoursDelta} onChange={e => setHoursDelta(parseFloat(e.target.value))} />
                        <div className="flex justify-end gap-2"><OceanButton variant="ghost" onClick={() => setShowAddHours(false)}>Cancel</OceanButton><OceanButton onClick={handleAddHours}>Add</OceanButton></div>
                    </div>
                </div>
            )}
            {/* Rule/Log Modals would be here too */}
            {showAddRule && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-[#0c1222] border border-white/10 p-6 rounded-2xl w-full max-w-sm space-y-4">
                        <h3 className="text-white font-semibold">New Rule</h3>
                        <OceanInput label="Task" value={newRule.task_name || ''} onChange={e => setNewRule({ ...newRule, task_name: e.target.value })} />
                        <div className="grid grid-cols-2 gap-2">
                            <select className="bg-white/5 p-2 rounded text-white" value={newRule.rule_type} onChange={e => setNewRule({ ...newRule, rule_type: e.target.value as any })}><option value="hours">Hours</option><option value="days">Days</option></select>
                            <OceanInput type="number" value={newRule.interval_value || ''} onChange={e => setNewRule({ ...newRule, interval_value: parseInt(e.target.value) })} />
                        </div>
                        <div className="flex justify-end gap-2"><OceanButton variant="ghost" onClick={() => setShowAddRule(false)}>Cancel</OceanButton><OceanButton onClick={handleCreateRule}>Create</OceanButton></div>
                    </div>
                </div>
            )}
            {showLogMaintenance && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-[#0c1222] border border-white/10 p-6 rounded-2xl w-full max-w-sm space-y-4">
                        <h3 className="text-white font-semibold">Log Maintenance</h3>
                        <OceanInput label="Task" value={newLog.task_name || ''} onChange={e => setNewLog({ ...newLog, task_name: e.target.value })} />
                        <OceanInput label="Date" type="date" value={newLog.performed_at} onChange={e => setNewLog({ ...newLog, performed_at: e.target.value })} />
                        <div className="flex justify-end gap-2"><OceanButton variant="ghost" onClick={() => setShowLogMaintenance(false)}>Cancel</OceanButton><OceanButton onClick={handleLogMaintenance}>Save</OceanButton></div>
                    </div>
                </div>
            )}
        </div>
    )
}
