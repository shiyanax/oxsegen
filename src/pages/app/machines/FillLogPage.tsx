
import { useEffect, useState } from 'react'
import { cn } from '../../../lib/utils/cn'
import { OceanPageHeader, OceanCard, OceanButton, OceanBadge, OceanInput } from '../../../components/ocean'
import { listFillLogs, createFillLog, listCylinders } from '../../../lib/api/machines'
import type { FillLog, CreateFillLogInput, Cylinder } from '../../../types/machines'
import { Loader2, Plus, Wind, Droplets } from 'lucide-react'
import { toast } from 'react-hot-toast'

export default function FillLogPage() {
    const [loading, setLoading] = useState(true)
    const [logs, setLogs] = useState<FillLog[]>([])
    const [cylinders, setCylinders] = useState<Cylinder[]>([])
    const [showForm, setShowForm] = useState(false)

    const [formData, setFormData] = useState<Partial<CreateFillLogInput>>({
        fill_type: 'air',
        start_pressure_bar: 50,
        end_pressure_bar: 200,
        filled_at: new Date().toISOString().split('T')[0]
    })

    useEffect(() => {
        loadData()
    }, [])

    async function loadData() {
        setLoading(true)
        try {
            const [logData, cylData] = await Promise.all([
                listFillLogs(50),
                listCylinders()
            ])
            setLogs(logData)
            setCylinders(cylData)
        } catch (error) {
            toast.error('Failed to load data')
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async () => {
        if (formData.fill_type === 'nitrox' && !formData.nitrox_o2_percent) return toast.error('O2% required for Nitrox')

        try {
            await createFillLog(formData as any)
            toast.success('Fill logged')
            setShowForm(false)
            setFormData({ fill_type: 'air', start_pressure_bar: 50, end_pressure_bar: 200, filled_at: new Date().toISOString().split('T')[0] })
            loadData()
        } catch (error) {
            toast.error('Failed to save log')
        }
    }

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Fill Logs"
                subtitle="Track air and nitrox fills"
                actions={
                    <OceanButton onClick={() => setShowForm(true)}>
                        <Plus className="size-4 mr-2" />
                        Log Fill
                    </OceanButton>
                }
            />

            {/* Dashboard Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <OceanCard className="p-4 flex items-center gap-4 border-primary/20 bg-primary/5">
                    <div className="p-2.5 rounded-xl bg-primary/20 text-primary">
                        <Droplets className="size-5" />
                    </div>
                    <div>
                        <p className="text-[10px] uppercase tracking-wider text-primary/70 font-bold">Total Fills</p>
                        <p className="text-xl font-bold text-white">{logs.length}</p>
                    </div>
                </OceanCard>
                <OceanCard className="p-4 flex items-center gap-4 border-blue-500/20 bg-blue-500/5">
                    <div className="p-2.5 rounded-xl bg-blue-500/20 text-blue-400">
                        <Wind className="size-5" />
                    </div>
                    <div>
                        <p className="text-[10px] uppercase tracking-wider text-blue-400/70 font-bold">Air Fills</p>
                        <p className="text-xl font-bold text-white">{logs.filter(l => l.fill_type === 'air').length}</p>
                    </div>
                </OceanCard>
            </div>

            {/* Logs List */}
            <div className="space-y-3">
                <div className="flex items-center justify-between px-2 text-[10px] uppercase tracking-widest text-white/30 font-bold">
                    <span>Recent Logs</span>
                    <span>Status</span>
                </div>

                {loading ? (
                    <div className="p-20 flex justify-center"><Loader2 className="animate-spin text-primary size-8" /></div>
                ) : logs.length === 0 ? (
                    <OceanCard className="p-12 text-center">
                        <Droplets className="size-12 text-white/10 mx-auto mb-4" />
                        <p className="text-white/40">No fill logs recorded yet</p>
                    </OceanCard>
                ) : (
                    <div className="grid gap-3">
                        {logs.map(log => (
                            <OceanCard key={log.id} className="p-0 overflow-hidden group hover:border-primary/30 transition-all duration-300">
                                <div className="p-4 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className={cn(
                                            "size-12 rounded-2xl flex items-center justify-center border transition-all duration-300 shadow-lg",
                                            log.fill_type === 'nitrox'
                                                ? "bg-yellow-500/10 border-yellow-500/20 text-yellow-500 shadow-yellow-500/5"
                                                : "bg-blue-500/10 border-blue-400/20 text-blue-400 shadow-blue-400/5"
                                        )}>
                                            {log.fill_type === 'nitrox' ? <Wind className="size-6" /> : <Droplets className="size-6" />}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-semibold text-white tracking-tight">
                                                    {log.cylinder_serial || 'Standard Fill'}
                                                </h3>
                                                <span className={cn(
                                                    "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                                                    log.fill_type === 'nitrox'
                                                        ? "bg-yellow-500/10 border-yellow-500/30 text-yellow-500"
                                                        : "bg-blue-500/10 border-blue-400/30 text-blue-400"
                                                )}>
                                                    {log.fill_type === 'nitrox' ? `EANx ${log.nitrox_o2_percent}%` : 'Air'}
                                                </span>
                                            </div>
                                            <p className="text-xs text-white/50 mt-1 flex items-center gap-2">
                                                <span className="text-white/30 font-mono">{new Date(log.filled_at).toLocaleDateString()}</span>
                                                <span className="size-1 bg-white/10 rounded-full" />
                                                <span>{log.start_pressure_bar} → {log.end_pressure_bar} bar</span>
                                            </p>
                                        </div>
                                    </div>

                                    <div className="text-right hidden sm:block">
                                        <div className="text-xs text-white/30 font-medium uppercase tracking-widest mb-1">Volume Filled</div>
                                        <div className="text-lg font-bold text-white/90 font-mono">
                                            {((log.end_pressure_bar - log.start_pressure_bar) * 11.1).toFixed(0)} <span className="text-[10px] text-white/30 ml-1 font-sans">Liters</span>
                                        </div>
                                    </div>
                                </div>
                                <div className={cn(
                                    "h-1 w-full opacity-30",
                                    log.fill_type === 'nitrox' ? "bg-yellow-500" : "bg-blue-400"
                                )} />
                            </OceanCard>
                        ))}
                    </div>
                )}
            </div>

            {showForm && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center z-50 p-4 transition-all duration-500">
                    <div className="bg-[#0c1222]/90 border border-white/10 p-8 rounded-[2rem] w-full max-w-md space-y-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />

                        <div className="space-y-1">
                            <h3 className="text-2xl font-bold text-white tracking-tight">Log New Fill</h3>
                            <p className="text-sm text-white/40">Record compressed air or nitrox session</p>
                        </div>

                        <div className="space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold uppercase tracking-widest text-white/30 ml-1">Gas Type</label>
                                    <select
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-primary/50 transition-colors"
                                        value={formData.fill_type}
                                        onChange={e => setFormData({ ...formData, fill_type: e.target.value as any })}
                                    >
                                        <option value="air">Air</option>
                                        <option value="nitrox">Nitrox</option>
                                    </select>
                                </div>
                                {formData.fill_type === 'nitrox' && (
                                    <div className="space-y-1.5 animate-in slide-in-from-right-4 duration-300">
                                        <OceanInput label="O2 Percentage" type="number" placeholder="32" value={formData.nitrox_o2_percent} onChange={e => setFormData({ ...formData, nitrox_o2_percent: parseFloat(e.target.value) })} />
                                    </div>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold uppercase tracking-widest text-white/30 ml-1">Cylinder ID</label>
                                <select
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-primary/50 transition-colors"
                                    onChange={e => {
                                        const cyl = cylinders.find(c => c.id === e.target.value)
                                        setFormData({ ...formData, cylinder_id: e.target.value, cylinder_serial: cyl?.serial_number })
                                    }}
                                >
                                    <option value="">Guest/Unknown Cylinder</option>
                                    {cylinders.map(c => (
                                        <option key={c.id} value={c.id}>{c.serial_number} — {c.size_liters}L {c.material}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <OceanInput label="Start (Bar)" type="number" value={formData.start_pressure_bar} onChange={e => setFormData({ ...formData, start_pressure_bar: parseInt(e.target.value) })} />
                                <OceanInput label="End (Bar)" type="number" value={formData.end_pressure_bar} onChange={e => setFormData({ ...formData, end_pressure_bar: parseInt(e.target.value) })} />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                            <OceanButton variant="ghost" onClick={() => setShowForm(false)}>Cancel</OceanButton>
                            <OceanButton onClick={handleSubmit} className="px-8 shadow-primary/20 shadow-lg">Save Fill Record</OceanButton>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
