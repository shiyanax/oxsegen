import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { OceanCard, OceanButton, OceanBadge, OceanPageHeader } from '../../../components/ocean'
import {
    ArrowLeft, Mail, Phone, MapPin, Calendar, Clock,
    FileText, CheckCircle, Shield, User, Info,
    ExternalLink, AlertCircle
} from 'lucide-react'
import { getRegistration, listRegistrationEvents, markRegistrationConverted } from '../../../lib/api/registrations'
import type { Registration, RegistrationEvent } from '../../../types/registrations'
import { toast } from 'react-hot-toast'
import { format } from 'date-fns'

export default function RegistrationDetailPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [registration, setRegistration] = useState<Registration | null>(null)
    const [events, setEvents] = useState<RegistrationEvent[]>([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        if (id) loadData()
    }, [id])

    const loadData = async () => {
        try {
            setLoading(true)
            const [reg, evts] = await Promise.all([
                getRegistration(id!),
                listRegistrationEvents(id!)
            ])
            setRegistration(reg)
            setEvents(evts)
        } catch (error: any) {
            toast.error(error.message || 'Failed to load registration details')
            navigate('/app/registrations')
        } finally {
            setLoading(false)
        }
    }

    const handleConvertToBooking = async () => {
        if (!registration) return

        try {
            setSubmitting(true)
            // Navigate to booking creation page with pre-filled state
            const state = {
                customerId: registration.created_customer_id,
                registrationId: registration.id,
                arrivalDate: registration.arrival_date,
                departureDate: registration.departure_date,
                interests: registration.metadata?.interests || [],
                prefill: true
            }

            // Note: We navigate to booking create page.
            // When the booking is successfully created, the creation page should call markRegistrationConverted.
            // Or we do it here if we want to "reserve" it first.
            // The request says "Pre-fill booking creation form... After booking created: update registrations.status = 'converted'"

            navigate('/app/bookings/new', { state })
        } catch (error: any) {
            toast.error(error.message || 'Failed to initiate conversion')
        } finally {
            setSubmitting(false)
        }
    }

    if (loading || !registration) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="h-8 w-8 animate-spin text-primary border-4 border-primary/20 border-t-primary rounded-full" />
            </div>
        )
    }

    const metadata = registration.metadata || {}
    const isConverted = registration.status === 'converted'

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <OceanPageHeader
                title={registration.full_name}
                subtitle={`Source: ${registration.source === 'walk_in' ? 'Walk-In' : 'Online Form'} • Submitted ${format(new Date(registration.created_at), 'PPP')}`}
                backTo="/app/registrations"
                actions={
                    <>
                        {!isConverted && (
                            <OceanButton onClick={handleConvertToBooking} disabled={submitting}>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Convert to Booking
                            </OceanButton>
                        )}
                        {registration.created_customer_id && (
                            <Link to={`/app/customers/${registration.created_customer_id}`}>
                                <OceanButton variant="secondary">
                                    <User className="h-4 w-4 mr-2" />
                                    View CRM Profile
                                </OceanButton>
                            </Link>
                        )}
                    </>
                }
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Info */}
                <div className="lg:col-span-2 space-y-6">
                    <OceanCard className="p-6">
                        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                            <Info className="h-5 w-5 text-primary" />
                            Diver Profile & Trip Details
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <DetailItem label="Full Name" value={registration.full_name} />
                                <DetailItem label="Email" value={registration.email} />
                                <DetailItem label="Phone" value={registration.phone} />
                                <DetailItem label="Nationality" value={registration.nationality} />
                                <DetailItem label="Date of Birth" value={registration.date_of_birth ? format(new Date(registration.date_of_birth), 'dd MMM yyyy') : null} />
                            </div>
                            <div className="space-y-4">
                                <DetailItem label="Arrival Date" value={registration.arrival_date ? format(new Date(registration.arrival_date), 'dd MMM yyyy') : 'No Date'} icon={Calendar} />
                                <DetailItem label="Departure Date" value={registration.departure_date ? format(new Date(registration.departure_date), 'dd MMM yyyy') : 'No Date'} icon={Calendar} />
                                <DetailItem label="Planned Stay" value={metadata.hotel || 'Not specified'} icon={MapPin} />
                                <DetailItem label="Interests" value={metadata.interests?.join(', ') || 'General Diving'} icon={FileText} />
                                <DetailItem label="Status" value={
                                    <OceanBadge variant={registration.status === 'converted' ? 'success' : 'primary'}>
                                        {registration.status}
                                    </OceanBadge>
                                } />
                            </div>
                        </div>
                    </OceanCard>

                    <OceanCard className="p-6">
                        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                            <Shield className="h-5 w-5 text-primary" />
                            Diving Experience & Medical
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <DetailItem label="Agency" value={registration.cert_agency} />
                                <DetailItem label="Cert Level" value={registration.certification_level} />
                                <DetailItem label="Last Dive" value={registration.last_dive_date ? format(new Date(registration.last_dive_date), 'dd MMM yyyy') : 'Unknown'} />
                                <DetailItem label="Nitrox" value={registration.nitrox_certified ? 'Yes' : 'No'} />
                            </div>
                            <div className="space-y-2">
                                <p className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-2">Medical Status</p>
                                {registration.medical_requires_doctor ? (
                                    <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400">
                                        <AlertCircle className="h-4 w-4" />
                                        <span className="text-sm font-bold">Doctor Clearance Required</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
                                        <CheckCircle className="h-4 w-4" />
                                        <span className="text-sm font-bold">No Medical Concerns Reported</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {registration.medical_questions && (
                            <div className="mt-8 pt-6 border-t border-white/5">
                                <p className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-4">Medical Questionnaire Responses</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                                    {Object.entries(registration.medical_questions).map(([q, v]) => (
                                        <div key={q} className="flex justify-between items-center py-1 text-sm">
                                            <span className="text-white/60 capitalize">{q.replace(/_/g, ' ')}</span>
                                            <span className={v ? 'text-red-400 font-bold' : 'text-white/30'}>{v ? 'YES' : 'No'}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </OceanCard>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <OceanCard className="p-6">
                        <h4 className="text-sm font-black text-white/30 uppercase tracking-[0.2em] mb-4">Internal Notes</h4>
                        <div className="p-4 bg-white/5 border border-white/10 rounded-xl text-sm text-white/70 leading-relaxed italic">
                            {registration.notes || 'No internal notes provided with this registration.'}
                        </div>
                    </OceanCard>

                    <OceanCard className="p-6">
                        <h4 className="text-sm font-black text-white/30 uppercase tracking-[0.2em] mb-4">Timeline</h4>
                        <div className="space-y-4">
                            {events.map((evt) => (
                                <div key={evt.id} className="relative pl-6 pb-4 border-l border-white/10 last:pb-0">
                                    <div className="absolute left-[-5px] top-1 h-2 w-2 rounded-full bg-primary" />
                                    <p className="text-sm font-bold text-white capitalize">{evt.event_type.replace(/_/g, ' ')}</p>
                                    <p className="text-[10px] text-white/40">{format(new Date(evt.created_at), 'dd MMM yyyy HH:mm')}</p>
                                </div>
                            ))}
                            <div className="relative pl-6 pb-4 border-l border-white/10 last:pb-0">
                                <div className="absolute left-[-5px] top-1 h-2 w-2 rounded-full bg-white/20" />
                                <p className="text-sm font-bold text-white/40">Registration Received</p>
                                <p className="text-[10px] text-white/20">{format(new Date(registration.created_at), 'dd MMM yyyy HH:mm')}</p>
                            </div>
                        </div>
                    </OceanCard>
                </div>
            </div>
        </div>
    )
}

function DetailItem({ label, value, icon: Icon }: { label: string, value: any, icon?: any }) {
    return (
        <div className="flex items-start gap-3">
            {Icon && <Icon className="h-4 w-4 text-primary shrink-0 mt-0.5" />}
            <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-white/20">{label}</p>
                <div className="text-sm text-white font-medium">{value || <span className="text-white/10">N/A</span>}</div>
            </div>
        </div>
    )
}
