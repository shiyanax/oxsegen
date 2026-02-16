import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { OceanCard } from '../components/ocean'
import { tenantApi, type DiveCenterStatus } from '../lib/api/tenant'
import { toast } from 'react-hot-toast'
import { Loader2, Upload, CheckCircle, Clock, AlertTriangle, FileText } from 'lucide-react'

const StatusBadge = ({ status }: { status: DiveCenterStatus }) => {
    switch (status) {
        case 'pending':
            return <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-yellow-500/10 text-yellow-400 rounded-full text-xs font-semibold uppercase tracking-wider border border-yellow-500/20"><Clock className="h-3 w-3" /> Pending Review</span>
        case 'approved':
            return <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-500/10 text-green-400 rounded-full text-xs font-semibold uppercase tracking-wider border border-green-500/20"><CheckCircle className="h-3 w-3" /> Approved</span>
        case 'suspended':
            return <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-500/10 text-red-400 rounded-full text-xs font-semibold uppercase tracking-wider border border-red-500/20"><AlertTriangle className="h-3 w-3" /> Suspended</span>
        case 'rejected': // Add rejected case explicitly even if similar to suspended
            return <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-500/10 text-red-400 rounded-full text-xs font-semibold uppercase tracking-wider border border-red-500/20"><AlertTriangle className="h-3 w-3" /> Rejected</span>
        default:
            return null
    }
}

export function PendingPage() {
    const navigate = useNavigate()
    const [center, setCenter] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [uploading, setUploading] = useState(false)
    const [docs, setDocs] = useState<any[]>([])

    // Fetch details
    const fetchData = async () => {
        try {
            const profile = await tenantApi.getMyProfileState()
            if (!profile.myDiveCenter) {
                navigate('/onboarding/create-center')
                return
            }

            // If approved, redirect immediately
            if (profile.myDiveCenter.status === 'approved') {
                navigate('/app')
                return
            }

            const details = await tenantApi.getDiveCenterDetails(profile.myDiveCenter.id)
            setCenter(details)

            // Fetch docs
            const documents = await tenantApi.listCenterDocuments(profile.myDiveCenter.id)
            setDocs(documents || [])

        } catch (error) {
            console.error("Failed to load center details", error)
        } finally {
            setLoading(false)
        }
    }

    // Initial load
    useEffect(() => {
        fetchData()

        // Poll every 5s for status updates
        const interval = setInterval(fetchData, 5000)
        return () => clearInterval(interval)
    }, [])

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!center || !file) return

        setUploading(true)
        try {
            await tenantApi.uploadCenterDocument(center.id, file, 'additional_doc')
            toast.success('Document uploaded successfully')
            fetchData() // refresh docs list
        } catch (error: any) {
            toast.error('Upload failed: ' + error.message)
        } finally {
            setUploading(false)
        }
    }

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-background text-primary">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

    if (!center) return null

    return (
        <div className="min-h-screen bg-background flex flex-col items-center pt-24 px-4 pb-12">
            <OceanCard className="max-w-3xl w-full p-8 mb-8 border-l-4 border-l-yellow-500/50">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-white mb-1">{center.name}</h1>
                        <p className="text-white/60 text-sm">Application ID: {center.id}</p>
                    </div>
                    <StatusBadge status={center.status} />
                </div>

                <div className="bg-white/5 rounded-xl p-6 mb-8">
                    <h2 className="text-lg font-semibold text-white mb-2">Application Status</h2>
                    <p className="text-white/70 leading-relaxed">
                        {center.status === 'pending'
                            ? "Your application is currently under review by our administration team. We will notify you once your dive center is approved. Meanwhile, please ensure all required documents are uploaded."
                            : "Your account is currently suspended. Please contact support for more information."
                        }
                    </p>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-white font-medium">Submitted Documents</h3>
                        {center.status === 'pending' && (
                            <label className="cursor-pointer">
                                <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
                                <span className="inline-flex items-center gap-2 text-primary text-sm font-semibold hover:text-primary/80 transition-colors">
                                    {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                                    Upload Document
                                </span>
                            </label>
                        )}
                    </div>

                    {docs.length === 0 ? (
                        <div className="text-center py-8 text-white/30 text-sm border border-dashed border-white/10 rounded-xl">
                            No documents uploaded yet.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-2">
                            {docs.map((doc: any) => (
                                <div key={doc.name} className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-white/5">
                                    <FileText className="h-5 w-5 text-white/40" />
                                    <span className="text-sm text-white/80 truncate flex-1">{doc.name.split('/').pop()}</span>
                                    <span className="text-xs text-white/30 whitespace-nowrap">
                                        {(doc.metadata?.size / 1024).toFixed(1)} KB
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </OceanCard>

            <div className="text-center">
                <p className="text-white/40 text-xs">Need help? Contact <a href="mailto:support@oxsegen.com" className="text-primary hover:underline">support@oxsegen.com</a></p>
            </div>
        </div>
    )
}
