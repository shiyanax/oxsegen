import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { tenantApi, type DiveCenterStatus } from '../../lib/api/tenant'
import { OceanCard, OceanButton } from '../../components/ocean'
import { Loader2, ArrowLeft, CheckCircle, XCircle, AlertTriangle, FileText, Download } from 'lucide-react'
import { toast } from 'react-hot-toast'

export function ApprovalDetailPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [center, setCenter] = useState<any>(null)
    const [docs, setDocs] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [actionLoading, setActionLoading] = useState(false)

    useEffect(() => {
        if (!id) return
        async function load() {
            try {
                const data = await tenantApi.getDiveCenterDetails(id!)
                setCenter(data)

                const documents = await tenantApi.listCenterDocuments(id!)
                setDocs(documents || [])
            } catch (error) {
                console.error(error)
                toast.error('Failed to load center details')
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [id])

    const handleAction = async (newStatus: DiveCenterStatus) => {
        if (!confirm(`Are you sure you want to change status to ${newStatus}?`)) return

        setActionLoading(true)
        try {
            await tenantApi.adminUpdateCenterStatus(id!, newStatus)
            toast.success(`Dive center status updated to ${newStatus}`)
            // refresh
            const data = await tenantApi.getDiveCenterDetails(id!)
            setCenter(data)
        } catch (error: any) {
            toast.error(error.message || 'Failed to update status')
        } finally {
            setActionLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-background text-primary">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

    if (!center) return <div className="p-8 text-white">Center not found</div>

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'approved': return 'text-green-400 bg-green-500/10 border-green-500/20'
            case 'pending': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20'
            case 'suspended': return 'text-red-400 bg-red-500/10 border-red-500/20'
            case 'rejected': return 'text-red-400 bg-red-500/10 border-red-500/20'
            default: return 'text-white/60 bg-white/5 border-white/10'
        }
    }

    return (
        <div className="p-6 md:p-8 space-y-8 max-w-5xl mx-auto">
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/admin/approvals')} className="p-2 hover:bg-white/5 rounded-full text-white/60 hover:text-white transition-colors">
                    <ArrowLeft className="h-5 w-5" />
                </button>
                <h1 className="text-2xl font-bold text-white">Review Application</h1>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${getStatusColor(center.status)}`}>
                    {center.status}
                </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Info */}
                <div className="lg:col-span-2 space-y-6">
                    <OceanCard className="p-6">
                        <h2 className="text-lg font-semibold text-white mb-6 border-b border-white/10 pb-4">Organization Details</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="text-xs font-medium text-white/40 uppercase tracking-wider">Center Name</label>
                                <p className="text-white font-medium mt-1 text-lg">{center.name}</p>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-white/40 uppercase tracking-wider">Join Date</label>
                                <p className="text-white/80 mt-1">{new Date(center.created_at).toLocaleDateString()}</p>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-white/40 uppercase tracking-wider">Email</label>
                                <p className="text-white/80 mt-1">{center.email || 'N/A'}</p>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-white/40 uppercase tracking-wider">Phone</label>
                                <p className="text-white/80 mt-1">{center.phone || 'N/A'}</p>
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-xs font-medium text-white/40 uppercase tracking-wider">Address</label>
                                <p className="text-white/80 mt-1">{center.address || 'N/A'}</p>
                            </div>
                        </div>
                    </OceanCard>

                    <OceanCard className="p-6">
                        <h2 className="text-lg font-semibold text-white mb-6 border-b border-white/10 pb-4">Documents</h2>
                        {docs.length === 0 ? (
                            <div className="py-8 text-center text-white/30 border border-dashed border-white/10 rounded-lg">
                                No documents found.
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {docs.map((doc: any) => (
                                    <div key={doc.name} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5 group hover:border-white/20 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                                <FileText className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-white">{doc.name.split('/').pop()}</p>
                                                <p className="text-xs text-white/40">{(doc.metadata?.size / 1024).toFixed(1)} KB • {new Date(doc.created_at || Date.now()).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        {/* Since getting a signed URL is complex in this setup without direct access, we just show download icon purely UI for now unless we implement getSignedUrl in api */}
                                        <button className="p-2 text-white/40 hover:text-white transition-colors" title="Download feature to come">
                                            <Download className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </OceanCard>
                </div>

                {/* Actions Sidebar */}
                <div className="space-y-6">
                    <OceanCard className="p-6 sticky top-24">
                        <h2 className="text-lg font-semibold text-white mb-4">Actions</h2>
                        <div className="space-y-3">
                            {center.status === 'pending' && (
                                <>
                                    <OceanButton
                                        className="w-full justify-start gap-2 bg-transparent text-emerald-400 border border-emerald-500/50 shadow-[0_0_15px_rgba(52,211,153,0.2)] hover:bg-emerald-500/10 hover:border-emerald-500 hover:shadow-[0_0_25px_rgba(52,211,153,0.4)] transition-all"
                                        onClick={() => handleAction('approved')}
                                        isLoading={actionLoading}
                                    >
                                        <CheckCircle className="h-4 w-4" /> Approve Application
                                    </OceanButton>
                                    <OceanButton
                                        className="w-full justify-start gap-2 bg-transparent text-red-400 border border-red-500/50 shadow-[0_0_15px_rgba(248,113,113,0.15)] hover:bg-red-500/10 hover:border-red-500 hover:shadow-[0_0_25px_rgba(248,113,113,0.3)] transition-all"
                                        onClick={() => handleAction('rejected')}
                                        isLoading={actionLoading}
                                    >
                                        <XCircle className="h-4 w-4" /> Reject Application
                                    </OceanButton>
                                </>
                            )}

                            {center.status === 'approved' && (
                                <OceanButton
                                    className="w-full justify-start gap-2 bg-transparent text-amber-400 border border-amber-500/50 shadow-[0_0_15px_rgba(251,191,36,0.15)] hover:bg-amber-500/10 hover:border-amber-500 hover:shadow-[0_0_25px_rgba(251,191,36,0.3)] transition-all"
                                    onClick={() => handleAction('suspended')}
                                    isLoading={actionLoading}
                                >
                                    <AlertTriangle className="h-4 w-4" /> Suspend Account
                                </OceanButton>
                            )}

                            {center.status === 'suspended' && (
                                <OceanButton
                                    className="w-full justify-start gap-2 bg-transparent text-emerald-400 border border-emerald-500/50 shadow-[0_0_15px_rgba(52,211,153,0.2)] hover:bg-emerald-500/10 hover:border-emerald-500 hover:shadow-[0_0_25px_rgba(52,211,153,0.4)] transition-all"
                                    onClick={() => handleAction('approved')}
                                    isLoading={actionLoading}
                                >
                                    <CheckCircle className="h-4 w-4" /> Reinstate Account
                                </OceanButton>
                            )}

                            {center.status === 'rejected' && (
                                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-300">
                                    Application has been rejected.
                                </div>
                            )}
                        </div>
                    </OceanCard>

                    <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                        <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">Audit Log</h3>
                        <p className="text-xs text-white/30">Audit feature coming soon.</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
