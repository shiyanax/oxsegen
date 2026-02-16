import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom'
import { OceanCard, OceanButton, OceanBadge, OceanPageHeader, OceanFilterTabs } from '../../../components/ocean'
import {
    ArrowLeft, Edit, Upload, Loader2, Mail, Phone, MapPin, User, Calendar,
    AlertCircle, FileText, RefreshCw, Download, Trash2, Clock
} from 'lucide-react'
import {
    getCustomer,
    getCustomerFlags,
    updateCustomerFlags,
    listCustomerDocuments,
    uploadCustomerDocument,
    getDocumentUrl,
    deleteCustomerDocument,
    listTimelineEvents
} from '../../../lib/api/customers'
import type { CustomerWithFlags, CustomerDocument, DocumentType, TimelineEvent } from '../../../types/customers'
import { toast } from 'react-hot-toast'


import { CustomerTimelineTab } from '../../../components/customers/tabs/CustomerTimelineTab'
import { CustomerRegistrationsTab } from '../../../components/customers/tabs/CustomerRegistrationsTab'
import { CustomerBookingsTab } from '../../../components/customers/tabs/CustomerBookingsTab'
import { CustomerTripsTab } from '../../../components/customers/tabs/CustomerTripsTab'
import { CustomerInvoicesTab } from '../../../components/customers/tabs/CustomerInvoicesTab'

export function CustomerProfilePage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()
    const activeTab = searchParams.get('tab') || 'overview'

    const [customer, setCustomer] = useState<CustomerWithFlags | null>(null)
    const [documents, setDocuments] = useState<CustomerDocument[]>([])
    const [loading, setLoading] = useState(true)
    const [uploading, setUploading] = useState(false)

    useEffect(() => {
        if (id) {
            loadCustomer()
            if (activeTab === 'documents') loadDocuments()
        }
    }, [id, activeTab])

    const loadCustomer = async () => {
        try {
            setLoading(true)
            const data = await getCustomer(id!)
            setCustomer(data)
        } catch (error: any) {
            toast.error(error.message || 'Failed to load customer')
            navigate('/app/customers')
        } finally {
            setLoading(false)
        }
    }

    const loadDocuments = async () => {
        try {
            const data = await listCustomerDocuments(id!)
            setDocuments(data)
        } catch (error: any) {
            toast.error(error.message || 'Failed to load documents')
        }
    }

    const handleFlagToggle = async (flag: 'medical_pending' | 'cert_missing' | 'needs_refresher') => {
        if (!customer?.flags) return

        try {
            const updated = await updateCustomerFlags(id!, {
                [flag]: !customer.flags[flag]
            })
            setCustomer(prev => prev ? { ...prev, flags: updated } : null)
            toast.success('Flag updated')
        } catch (error: any) {
            toast.error(error.message || 'Failed to update flag')
        }
    }

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, docType: DocumentType) => {
        const file = e.target.files?.[0]
        if (!file) return

        try {
            setUploading(true)
            await uploadCustomerDocument(id!, docType, file)
            toast.success('Document uploaded successfully')
            loadDocuments()
        } catch (error: any) {
            toast.error(error.message || 'Failed to upload document')
        } finally {
            setUploading(false)
        }
    }

    const handleDownload = async (doc: CustomerDocument) => {
        try {
            const url = await getDocumentUrl(doc.file_path)
            window.open(url, '_blank')
        } catch (error: any) {
            toast.error(error.message || 'Failed to download document')
        }
    }

    const handleDeleteDocument = async (docId: string) => {
        if (!confirm('Are you sure you want to delete this document?')) return

        try {
            await deleteCustomerDocument(docId)
            toast.success('Document deleted')
            loadDocuments()
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete document')
        }
    }

    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'registrations', label: 'Registrations' },
        { id: 'bookings', label: 'Bookings' },
        { id: 'trips', label: 'Trips' },
        { id: 'invoices', label: 'Invoices' },
        { id: 'documents', label: 'Documents' },
        { id: 'flags', label: 'Flags' },
        { id: 'timeline', label: 'Timeline' }
    ]

    const docTypes: { type: DocumentType; label: string }[] = [
        { type: 'passport_id', label: 'Passport/ID' },
        { type: 'cert_card', label: 'Certification Card' },
        { type: 'insurance', label: 'Insurance' },
        { type: 'doctor_letter', label: 'Doctor Letter' },
        { type: 'other', label: 'Other' }
    ]

    if (loading || !customer) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="space-y-6 max-w-6xl">
            {/* Header */}
            {/* Header */}
            <OceanPageHeader
                title={customer.full_name}
                statusBadge={
                    (customer.flags?.medical_pending || customer.flags?.cert_missing || customer.flags?.needs_refresher) ? (
                        <div className="flex flex-wrap gap-1.5 ml-2">
                            {customer.flags?.medical_pending && (
                                <OceanBadge variant="warning" size="sm">
                                    <AlertCircle className="h-3 w-3 mr-1" />
                                    Medical
                                </OceanBadge>
                            )}
                            {customer.flags?.cert_missing && (
                                <OceanBadge variant="danger" size="sm">
                                    <FileText className="h-3 w-3 mr-1" />
                                    Cert
                                </OceanBadge>
                            )}
                            {customer.flags?.needs_refresher && (
                                <OceanBadge variant="info" size="sm">
                                    <RefreshCw className="h-3 w-3 mr-1" />
                                    Refresher
                                </OceanBadge>
                            )}
                        </div>
                    ) : undefined
                }
                subtitle={
                    <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-x-4 sm:gap-y-1 text-sm text-white/50">
                        {customer.email && (
                            <span className="flex items-center gap-1.5">
                                <Mail className="h-4 w-4 flex-shrink-0" />
                                <span className="truncate">{customer.email}</span>
                            </span>
                        )}
                        {customer.phone && (
                            <span className="flex items-center gap-1.5">
                                <Phone className="h-4 w-4 flex-shrink-0" />
                                {customer.phone}
                            </span>
                        )}
                    </div>
                }
                backTo="/app/customers"
                actions={
                    <Link to={`/app/customers/${id}/edit`}>
                        <OceanButton variant="secondary" size="sm">
                            <Edit className="h-4 w-4 md:mr-2" />
                            <span className="hidden md:inline">Edit</span>
                        </OceanButton>
                    </Link>
                }
            />


            <OceanFilterTabs
                tabs={tabs.map(tab => ({ value: tab.id, label: tab.label }))}
                activeTab={activeTab}
                onTabChange={(val) => setSearchParams({ tab: val })}
            />

            {/* Tab Content */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Personal Info */}
                    <OceanCard className="p-6">
                        <h2 className="text-lg font-semibold text-white mb-4 pb-3 border-b border-white/5">
                            Personal Information
                        </h2>
                        <div className="space-y-3">
                            {customer.date_of_birth && (
                                <div className="flex items-center gap-3">
                                    <Calendar className="h-4 w-4 text-white/40" />
                                    <div>
                                        <p className="text-xs text-white/40">Date of Birth</p>
                                        <p className="text-sm text-white">{new Date(customer.date_of_birth).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            )}
                            {customer.gender && (
                                <div className="flex items-center gap-3">
                                    <User className="h-4 w-4 text-white/40" />
                                    <div>
                                        <p className="text-xs text-white/40">Gender</p>
                                        <p className="text-sm text-white capitalize">{customer.gender}</p>
                                    </div>
                                </div>
                            )}
                            {customer.nationality && (
                                <div className="flex items-center gap-3">
                                    <MapPin className="h-4 w-4 text-white/40" />
                                    <div>
                                        <p className="text-xs text-white/40">Nationality</p>
                                        <p className="text-sm text-white">{customer.nationality}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </OceanCard>

                    {/* Contact Info */}
                    <OceanCard className="p-6">
                        <h2 className="text-lg font-semibold text-white mb-4 pb-3 border-b border-white/5">
                            Contact Information
                        </h2>
                        <div className="space-y-3">
                            {customer.address && (
                                <div>
                                    <p className="text-xs text-white/40 mb-1">Address</p>
                                    <p className="text-sm text-white">{customer.address}</p>
                                    {(customer.city || customer.country) && (
                                        <p className="text-sm text-white/60">
                                            {[customer.city, customer.country].filter(Boolean).join(', ')}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </OceanCard>

                    {/* Emergency Contact */}
                    {(customer.emergency_contact_name || customer.emergency_contact_phone) && (
                        <OceanCard className="p-6">
                            <h2 className="text-lg font-semibold text-white mb-4 pb-3 border-b border-white/5">
                                Emergency Contact
                            </h2>
                            <div className="space-y-2">
                                {customer.emergency_contact_name && (
                                    <div>
                                        <p className="text-xs text-white/40">Name</p>
                                        <p className="text-sm text-white">{customer.emergency_contact_name}</p>
                                    </div>
                                )}
                                {customer.emergency_contact_phone && (
                                    <div>
                                        <p className="text-xs text-white/40">Phone</p>
                                        <p className="text-sm text-white">{customer.emergency_contact_phone}</p>
                                    </div>
                                )}
                                {customer.emergency_contact_relationship && (
                                    <div>
                                        <p className="text-xs text-white/40">Relationship</p>
                                        <p className="text-sm text-white">{customer.emergency_contact_relationship}</p>
                                    </div>
                                )}
                            </div>
                        </OceanCard>
                    )}

                    {/* Notes */}
                    {customer.notes && (
                        <OceanCard className="p-6 lg:col-span-2">
                            <h2 className="text-lg font-semibold text-white mb-4 pb-3 border-b border-white/5">
                                Notes
                            </h2>
                            <p className="text-sm text-white/70 whitespace-pre-wrap">{customer.notes}</p>
                        </OceanCard>
                    )}
                </div>
            )}

            {activeTab === 'documents' && (
                <div className="space-y-6">
                    {/* Upload Section */}
                    <OceanCard className="p-6">
                        <h2 className="text-lg font-semibold text-white mb-4">Upload Document</h2>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                            {docTypes.map((docType) => (
                                <label
                                    key={docType.type}
                                    className="relative cursor-pointer p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-primary/20 transition-all text-center"
                                >
                                    <Upload className="h-6 w-6 text-primary mx-auto mb-2" />
                                    <p className="text-xs text-white/70">{docType.label}</p>
                                    <input
                                        type="file"
                                        className="hidden"
                                        onChange={(e) => handleFileUpload(e, docType.type)}
                                        disabled={uploading}
                                    />
                                </label>
                            ))}
                        </div>
                        {uploading && (
                            <div className="mt-4 flex items-center gap-2 text-sm text-white/60">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Uploading...
                            </div>
                        )}
                    </OceanCard>

                    {/* Documents List */}
                    {documents.length === 0 ? (
                        <OceanCard className="p-12 text-center">
                            <FileText className="h-12 w-12 text-white/20 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-white mb-2">No documents yet</h3>
                            <p className="text-sm text-white/50">Upload documents using the buttons above</p>
                        </OceanCard>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {documents.map((doc) => (
                                <OceanCard key={doc.id} className="p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <FileText className="h-4 w-4 text-primary flex-shrink-0" />
                                                <p className="text-sm font-medium text-white truncate">
                                                    {doc.label || doc.file_name}
                                                </p>
                                            </div>
                                            <p className="text-xs text-white/40">
                                                {docTypes.find(t => t.type === doc.doc_type)?.label}
                                            </p>
                                            <p className="text-xs text-white/30 mt-1">
                                                {new Date(doc.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleDownload(doc)}
                                                className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                                            >
                                                <Download className="h-4 w-4 text-white/60" />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteDocument(doc.id)}
                                                className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                                            >
                                                <Trash2 className="h-4 w-4 text-red-400" />
                                            </button>
                                        </div>
                                    </div>
                                </OceanCard>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'registrations' && <CustomerRegistrationsTab customerId={id!} />}
            {activeTab === 'bookings' && <CustomerBookingsTab customerId={id!} />}
            {activeTab === 'trips' && <CustomerTripsTab customerId={id!} />}
            {activeTab === 'invoices' && <CustomerInvoicesTab customerId={id!} />}

            {activeTab === 'flags' && (
                <OceanCard className="p-6">
                    <h2 className="text-lg font-semibold text-white mb-6">Customer Flags</h2>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                            <div className="flex items-center gap-3">
                                <AlertCircle className="h-5 w-5 text-amber-400" />
                                <div>
                                    <p className="font-medium text-white">Medical Pending</p>
                                    <p className="text-sm text-white/50">Awaiting medical clearance</p>
                                </div>
                            </div>
                            <button
                                onClick={() => handleFlagToggle('medical_pending')}
                                className={`relative w-12 h-6 rounded-full transition-colors ${customer.flags?.medical_pending ? 'bg-amber-500' : 'bg-white/10'
                                    }`}
                            >
                                <div
                                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${customer.flags?.medical_pending ? 'translate-x-6' : ''
                                        }`}
                                />
                            </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                            <div className="flex items-center gap-3">
                                <FileText className="h-5 w-5 text-red-400" />
                                <div>
                                    <p className="font-medium text-white">Certification Missing</p>
                                    <p className="text-sm text-white/50">Missing certification documents</p>
                                </div>
                            </div>
                            <button
                                onClick={() => handleFlagToggle('cert_missing')}
                                className={`relative w-12 h-6 rounded-full transition-colors ${customer.flags?.cert_missing ? 'bg-red-500' : 'bg-white/10'
                                    }`}
                            >
                                <div
                                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${customer.flags?.cert_missing ? 'translate-x-6' : ''
                                        }`}
                                />
                            </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                            <div className="flex items-center gap-3">
                                <RefreshCw className="h-5 w-5 text-blue-400" />
                                <div>
                                    <p className="font-medium text-white">Needs Refresher</p>
                                    <p className="text-sm text-white/50">Requires refresher course</p>
                                </div>
                            </div>
                            <button
                                onClick={() => handleFlagToggle('needs_refresher')}
                                className={`relative w-12 h-6 rounded-full transition-colors ${customer.flags?.needs_refresher ? 'bg-blue-500' : 'bg-white/10'
                                    }`}
                            >
                                <div
                                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${customer.flags?.needs_refresher ? 'translate-x-6' : ''
                                        }`}
                                />
                            </button>
                        </div>
                    </div>
                </OceanCard>
            )}

            {activeTab === 'timeline' && <CustomerTimelineTab customerId={id!} />}
        </div >
    )
}
