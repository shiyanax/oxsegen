
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { OceanPageHeader, OceanCard, OceanButton, OceanBadge, OceanInput, OceanEditButton } from '../../../components/ocean'
import {
    getCompressor,
    addCompressorHours,
    listCompressorRules,
    createCompressorRule,
    listCompressorLogs,
    createCompressorLog
} from '../../../lib/api/machines'
import type { Compressor, CompressorRule, CompressorLog } from '../../../types/machines'
import { Loader2, ArrowLeft, Plus, History, Pencil, Wrench, CheckCircle, Clock } from 'lucide-react'
import { toast } from 'react-hot-toast'

export default function CompressorDetailPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    if (!id) return null

    const [loading, setLoading] = useState(true)
    const [compressor, setCompressor] = useState<Compressor | null>(null)
    const [rules, setRules] = useState<CompressorRule[]>([])
    const [logs, setLogs] = useState<CompressorLog[]>([])
    const [activeTab, setActiveTab] = useState<'overview' | 'maintenance' | 'rules'>('overview')

    // Modal states
    const [showAddHours, setShowAddHours] = useState(false)
    const [showAddRule, setShowAddRule] = useState(false)
    const [showLogMaintenance, setShowLogMaintenance] = useState(false)

    // Form states
    const [hoursDelta, setHoursDelta] = useState(0)
    const [newRule, setNewRule] = useState<Partial<CompressorRule>>({ rule_type: 'hours', interval_value: 50, active: true })
    const [newLog, setNewLog] = useState<Partial<CompressorLog>>({ performed_at: new Date().toISOString().split('T')[0] })

    useEffect(() => {
        loadData()
    }, [id])

    async function loadData() {
        setLoading(true)
        try {
            const [compData, ruleData, logData] = await Promise.all([
                getCompressor(id!),
                listCompressorRules(id!),
                listCompressorLogs(id!)
            ])
            setCompressor(compData)
            setRules(ruleData)
            setLogs(logData)
        } catch (error) {
            toast.error('Failed to load details')
            navigate('/app/machines/compressors')
        } finally {
            setLoading(false)
        }
    }

    const handleAddHours = async () => {
        if (hoursDelta <= 0) return toast.error('Enter positive hours')
        try {
            await addCompressorHours(id!, hoursDelta)
            toast.success('Hours updated')
            setShowAddHours(false)
            setHoursDelta(0)
            loadData()
        } catch (error) {
            toast.error('Update failed')
        }
    }

    const handleCreateRule = async () => {
        if (!newRule.task_name || !newRule.interval_value) return toast.error('Missing fields')
        try {
            await createCompressorRule({ ...newRule, compressor_id: id! } as any)
            toast.success('Rule created')
            setShowAddRule(false)
            loadData()
        } catch (error) {
            toast.error('Failed to create rule')
        }
    }

    const handleLogMaintenance = async () => {
        if (!newLog.task_name || !newLog.performed_at) return toast.error('Missing fields')
        try {
            await createCompressorLog({
                ...newLog,
                compressor_id: id!,
                running_hours_at_service: compressor?.running_hours
            } as any)
            toast.success('Maintenance logged')
            setShowLogMaintenance(false)
            loadData()
        } catch (error) {
            toast.error('Failed to log maintenance')
        }
    }

    if (loading || !compressor) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" /></div>

    return (
        <div className="space-y-6 relative">
            <OceanPageHeader
                title={compressor.name}
                subtitle={`Serial: ${compressor.serial_number || 'N/A'}`}
                backTo="/app/machines/compressors"
                actions={
                    <div className="flex gap-2">
                        <OceanEditButton
                            variant="secondary"
                            onClick={() => navigate(`/app/machines/compressors/${id}/edit`)}
                        />
                        <OceanButton variant="secondary" onClick={() => setShowAddHours(true)}>
                            <Clock className="size-4 mr-2" />
                            Add Hours
                        </OceanButton>
                        <OceanButton variant="primary" onClick={() => setShowLogMaintenance(true)}>
                            <Wrench className="size-4 mr-2" />
                            Log Maintenance
                        </OceanButton>
                    </div>
                }
            />

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <OceanCard className="p-4">
                    <p className="text-white/50 text-sm">Running Hours</p>
                    <p className="text-2xl font-bold text-white">{compressor.running_hours.toFixed(1)}</p>
                </OceanCard>
                <OceanCard className="p-4">
                    <p className="text-white/50 text-sm">Status</p>
                    <div className="mt-1"><OceanBadge variant={compressor.status === 'active' ? 'primary' : 'secondary'}>{compressor.status}</OceanBadge></div>
                </OceanCard>
                <OceanCard className="p-4">
                    <p className="text-white/50 text-sm">Next Service</p>
                    <p className="text-white font-medium mt-1">Check Dashboard</p>
                    {/* Could compute specifically here but keeping simple */}
                </OceanCard>
                <OceanCard className="p-4">
                    <p className="text-white/50 text-sm">Type</p>
                    <p className="text-white font-medium mt-1 capitalize">{compressor.compressor_type}</p>
                </OceanCard>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-white/10">
                {['overview', 'maintenance', 'rules'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab as any)}
                        className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${activeTab === tab
                            ? 'border-primary text-primary'
                            : 'border-transparent text-white/50 hover:text-white'
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="min-h-[300px]">
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <OceanCard className="p-6 space-y-4">
                            <h3 className="font-semibold text-white">Device Information</h3>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div><p className="text-white/50">Brand</p><p className="text-white">{compressor.brand || '-'}</p></div>
                                <div><p className="text-white/50">Model</p><p className="text-white">{compressor.model || '-'}</p></div>
                                <div><p className="text-white/50">Install Date</p><p className="text-white">{compressor.install_date || '-'}</p></div>
                                <div><p className="text-white/50">Location</p><p className="text-white">{compressor.location || '-'}</p></div>
                            </div>
                            <div className="pt-4">
                                <p className="text-white/50 text-sm mb-1">Notes</p>
                                <p className="text-white/80 text-sm bg-white/5 p-3 rounded-lg">{compressor.notes || 'No notes'}</p>
                            </div>
                        </OceanCard>
                    </div>
                )}

                {activeTab === 'maintenance' && (
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-white font-medium">Service History</h3>
                        </div>
                        {logs.length === 0 ? (
                            <p className="text-white/50 text-center py-8">No log entries found.</p>
                        ) : (
                            <div className="space-y-2">
                                {logs.map(log => (
                                    <div key={log.id} className="bg-white/5 border border-white/10 rounded-lg p-4 flex justify-between items-center">
                                        <div>
                                            <p className="font-medium text-white">{log.task_name}</p>
                                            <p className="text-sm text-white/50">{new Date(log.performed_at).toLocaleDateString()} • {log.running_hours_at_service} hrs</p>
                                            {log.notes && <p className="text-xs text-white/40 mt-1">{log.notes}</p>}
                                        </div>
                                        {log.cost && <p className="text-white font-mono">${log.cost}</p>}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'rules' && (
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-white font-medium">Maintenance Schedule</h3>
                            <OceanButton size="sm" onClick={() => setShowAddRule(true)}>Add Rule</OceanButton>
                        </div>
                        {rules.length === 0 ? (
                            <p className="text-white/50 text-center py-8">No rules defined.</p>
                        ) : (
                            <div className="grid gap-3">
                                {rules.map(rule => (
                                    <div key={rule.id} className="bg-white/5 border border-white/10 p-4 rounded-lg flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-primary/10 text-primary rounded-lg">
                                                {rule.rule_type === 'hours' ? <Clock className="size-4" /> : <History className="size-4" />}
                                            </div>
                                            <div>
                                                <p className="font-medium text-white">{rule.task_name}</p>
                                                <p className="text-sm text-white/50">
                                                    Every {rule.interval_value} {rule.rule_type}
                                                </p>
                                            </div>
                                        </div>
                                        <OceanBadge variant={rule.active ? 'primary' : 'secondary'}>{rule.active ? 'Active' : 'Inactive'}</OceanBadge>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Modals as Overlay */}
            {showAddHours && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-[#0c1222] border border-white/10 p-6 rounded-2xl w-full max-w-sm space-y-4 shadow-2xl">
                        <h3 className="text-lg font-semibold text-white">Add Running Hours</h3>
                        <p className="text-sm text-white/50">Current: {compressor.running_hours.toFixed(1)} hrs</p>
                        <OceanInput
                            label="Hours to Add"
                            type="number"
                            step="0.1"
                            value={hoursDelta}
                            onChange={(e) => setHoursDelta(parseFloat(e.target.value))}
                            placeholder="e.g. 1.5"
                            autoFocus
                        />
                        <div className="flex justify-end gap-2 pt-2">
                            <OceanButton variant="ghost" onClick={() => setShowAddHours(false)}>Cancel</OceanButton>
                            <OceanButton onClick={handleAddHours}>Confirm</OceanButton>
                        </div>
                    </div>
                </div>
            )}

            {showAddRule && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-[#0c1222] border border-white/10 p-6 rounded-2xl w-full max-w-md space-y-4 shadow-2xl">
                        <h3 className="text-lg font-semibold text-white">New Maintenance Rule</h3>
                        <div className="space-y-3">
                            <OceanInput
                                label="Task Name"
                                value={newRule.task_name || ''}
                                onChange={e => setNewRule({ ...newRule, task_name: e.target.value })}
                                placeholder="e.g. Filter Change"
                            />
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-white/70 mb-1">Interval Type</label>
                                    <select
                                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
                                        value={newRule.rule_type}
                                        onChange={e => setNewRule({ ...newRule, rule_type: e.target.value as any })}
                                    >
                                        <option value="hours">Running Hours</option>
                                        <option value="days">Days</option>
                                    </select>
                                </div>
                                <OceanInput
                                    label="Interval Value"
                                    type="number"
                                    value={newRule.interval_value || 0}
                                    onChange={e => setNewRule({ ...newRule, interval_value: parseInt(e.target.value) })}
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-4">
                            <OceanButton variant="ghost" onClick={() => setShowAddRule(false)}>Cancel</OceanButton>
                            <OceanButton onClick={handleCreateRule}>Create Rule</OceanButton>
                        </div>
                    </div>
                </div>
            )}

            {showLogMaintenance && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-[#0c1222] border border-white/10 p-6 rounded-2xl w-full max-w-md space-y-4 shadow-2xl">
                        <h3 className="text-lg font-semibold text-white">Log Maintenance</h3>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-white/70 mb-1">Task Performed</label>
                                <select
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
                                    onChange={e => {
                                        const rule = rules.find(r => r.id === e.target.value)
                                        if (rule) setNewLog({ ...newLog, task_name: rule.task_name, rule_id: rule.id })
                                        else setNewLog({ ...newLog, task_name: e.target.value, rule_id: undefined })
                                    }}
                                >
                                    <option value="">Select a scheduled task...</option>
                                    {rules.map(r => <option key={r.id} value={r.id}>{r.task_name}</option>)}
                                    <option value="Unscheduled Service">Unscheduled / Repair</option>
                                </select>
                            </div>
                            {/* If unscheduled or custom logic, allow manual entry */}
                            {!newLog.rule_id && (
                                <OceanInput
                                    label="Task Description"
                                    value={newLog.task_name || ''}
                                    onChange={e => setNewLog({ ...newLog, task_name: e.target.value })}
                                />
                            )}
                            <OceanInput
                                label="Date Performed"
                                type="date"
                                value={newLog.performed_at || ''}
                                onChange={e => setNewLog({ ...newLog, performed_at: e.target.value })}
                            />
                            <OceanInput
                                label="Cost (Optional)"
                                type="number"
                                value={newLog.cost || ''}
                                onChange={e => setNewLog({ ...newLog, cost: parseFloat(e.target.value) })}
                            />
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-white/70 mb-1">Notes</label>
                                <textarea
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white h-20"
                                    value={newLog.notes || ''}
                                    onChange={e => setNewLog({ ...newLog, notes: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-4">
                            <OceanButton variant="ghost" onClick={() => setShowLogMaintenance(false)}>Cancel</OceanButton>
                            <OceanButton onClick={handleLogMaintenance}>Save Log</OceanButton>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
