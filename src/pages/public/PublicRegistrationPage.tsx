import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { OceanCard, OceanButton, OceanBadge } from '../../components/ocean'
import {
    validatePublicRegistrationLink,
    submitPublicRegistration
} from '../../lib/api/registrations'
import type {
    ValidateRegistrationLinkResponse,
    PublicRegistrationFormData
} from '../../types/registrations'
import {
    Loader2,
    CheckCircle2,
    AlertTriangle,
    ShieldCheck,
    HelpCircle,
    User,
    Mail,
    Phone,
    Calendar,
    HeartPulse,
    FileText,
    ArrowRight,
    ArrowLeft
} from 'lucide-react'
import { toast } from 'react-hot-toast'

export function PublicRegistrationPage() {
    const { centerSlug, token } = useParams<{ centerSlug: string, token: string }>()
    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [validation, setValidation] = useState<ValidateRegistrationLinkResponse | null>(null)
    const [submitted, setSubmitted] = useState(false)

    const [formData, setFormData] = useState<PublicRegistrationFormData>({
        full_name: '',
        email: '',
        phone: '',
        nationality: '',
        date_of_birth: '',
        arrival_date: '',
        departure_date: '',
        emergency_contact_name: '',
        emergency_contact_phone: '',
        certification_level: '',
        cert_agency: '',
        last_dive_date: '',
        nitrox_certified: false,
        medical_heart_condition: false,
        medical_respiratory_condition: false,
        medical_ear_problems: false,
        medical_diabetes: false,
        medical_epilepsy: false,
        medical_medications: false,
        medical_other: false,
        medical_details: '',
        marketing_consent: false
    })

    useEffect(() => {
        validateLink()
    }, [centerSlug, token])

    const validateLink = async () => {
        if (!centerSlug || !token) return
        try {
            setLoading(true)
            const res = await validatePublicRegistrationLink(centerSlug, token)
            setValidation(res)
        } catch (error) {
            setValidation({ ok: false, error: 'Connection error' })
        } finally {
            setLoading(false)
        }
    }

    const handleNext = () => setStep(prev => prev + 1)
    const handleBack = () => setStep(prev => prev - 1)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!centerSlug || !token) return

        try {
            setSubmitting(true)
            const res = await submitPublicRegistration(centerSlug, token, formData)
            if (res.success) {
                setSubmitted(true)
                toast.success('Registration submitted successfully!')
            } else {
                toast.error(res.error || 'Submission failed')
            }
        } catch (error: any) {
            toast.error(error.message || 'Submission failed')
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-[#050b14] flex flex-col items-center justify-center p-6 text-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                <p className="text-white/60">Verifying secure link...</p>
            </div>
        )
    }

    if (!validation?.ok) {
        return (
            <div className="min-h-screen bg-[#050b14] flex flex-col items-center justify-center p-6 text-center space-y-6">
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-full">
                    <AlertTriangle className="h-12 w-12 text-red-400" />
                </div>
                <div className="max-w-md">
                    <h1 className="text-2xl font-bold text-white">Link Invalid or Expired</h1>
                    <p className="text-white/50 mt-2">
                        {validation?.error || "This registration link is no longer valid or has reached its usage limit."}
                    </p>
                </div>
                <p className="text-sm text-white/30">Error Code: P4-INVALID-TOKEN</p>
            </div>
        )
    }

    if (submitted) {
        return (
            <div className="min-h-screen bg-[#050b14] flex flex-col items-center justify-center p-6 text-center space-y-6">
                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-full">
                    <CheckCircle2 className="h-12 w-12 text-green-400" />
                </div>
                <div className="max-w-md">
                    <h1 className="text-2xl font-bold text-white">Registration Complete</h1>
                    <p className="text-white/60 mt-3 leading-relaxed">
                        Thank you, <span className="text-primary font-medium">{formData.full_name}</span>.
                        Your registration for <span className="text-white font-medium">{validation.center?.name}</span> has been received.
                    </p>
                    <p className="text-sm text-white/40 mt-4">
                        A confirmation email has been sent to {formData.email}.
                    </p>
                </div>
                <div className="pt-6">
                    <OceanButton variant="secondary" onClick={() => window.close()}>
                        Close Window
                    </OceanButton>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#050b14] p-4 md:p-10 lg:p-16 flex flex-col items-center">
            {/* Branding */}
            <div className="w-full max-w-2xl mb-8 text-center space-y-2">
                <div className="inline-block p-1 rounded-xl bg-primary/20 backdrop-blur-xl border border-primary/30 mb-4">
                    <div className="px-4 py-1 text-xs font-bold text-primary uppercase tracking-[0.2em]">Secure Registration</div>
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">{validation.center?.name}</h1>
                <p className="text-white/40">Complete your profile before your visit</p>
            </div>

            {/* Stepper */}
            <div className="w-full max-w-2xl flex justify-between mb-8 px-4">
                {[1, 2, 3].map((s) => (
                    <div key={s} className="flex flex-col items-center gap-2">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${step === s ? 'bg-primary border-primary text-primary-foreground shadow-[0_0_15px_rgba(0,166,215,0.4)]' :
                            step > s ? 'bg-primary/20 border-primary/40 text-primary' :
                                'bg-white/5 border-white/10 text-white/20'
                            }`}>
                            {step > s ? <CheckCircle2 className="h-5 w-5" /> : s}
                        </div>
                    </div>
                ))}
            </div>

            <OceanCard className="w-full max-w-2xl p-6 md:p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* STEP 1: PERSONAL & CONTACT */}
                    {step === 1 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="flex items-center gap-2 mb-2">
                                <User className="h-5 w-5 text-primary" />
                                <h2 className="text-xl font-bold text-white">Personal Information</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white/70">Full Name *</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="First & Last Name"
                                        value={formData.full_name}
                                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/20 focus:ring-2 focus:ring-primary/60 outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white/70">Date of Birth *</label>
                                    <input
                                        required
                                        type="date"
                                        value={formData.date_of_birth}
                                        onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-primary/60 outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white/70">Email Address *</label>
                                    <input
                                        required
                                        type="email"
                                        placeholder="email@example.com"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/20 focus:ring-2 focus:ring-primary/60 outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white/70">Phone Number *</label>
                                    <input
                                        required
                                        type="tel"
                                        placeholder="+1..."
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/20 focus:ring-2 focus:ring-primary/60 outline-none"
                                    />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-sm font-medium text-white/70">Nationality *</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="e.g. Italian"
                                        value={formData.nationality}
                                        onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/20 focus:ring-2 focus:ring-primary/60 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="pt-4 flex justify-end">
                                <OceanButton type="button" onClick={handleNext} disabled={!formData.full_name || !formData.email}>
                                    Next Section
                                    <ArrowRight className="h-4 w-4 ml-2" />
                                </OceanButton>
                            </div>
                        </div>
                    )}

                    {/* STEP 2: DATES & DIVING */}
                    {step === 2 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="flex items-center gap-2 mb-2">
                                <Calendar className="h-5 w-5 text-primary" />
                                <h2 className="text-xl font-bold text-white">Visit & Diving Experience</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white/70">Arrival Date</label>
                                    <input
                                        type="date"
                                        value={formData.arrival_date}
                                        onChange={(e) => setFormData({ ...formData, arrival_date: e.target.value })}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-primary/60 outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white/70">Departure Date</label>
                                    <input
                                        type="date"
                                        value={formData.departure_date}
                                        onChange={(e) => setFormData({ ...formData, departure_date: e.target.value })}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-primary/60 outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white/70">Cert Level</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. PADI Open Water"
                                        value={formData.certification_level}
                                        onChange={(e) => setFormData({ ...formData, certification_level: e.target.value })}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/20 focus:ring-2 focus:ring-primary/60 outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white/70">Cert Agency</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. PADI / SSI / NAUI"
                                        value={formData.cert_agency}
                                        onChange={(e) => setFormData({ ...formData, cert_agency: e.target.value })}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/20 focus:ring-2 focus:ring-primary/60 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="pt-4 flex justify-between">
                                <OceanButton type="button" variant="secondary" onClick={handleBack}>
                                    <ArrowLeft className="h-4 w-4 mr-2" />
                                    Back
                                </OceanButton>
                                <OceanButton type="button" onClick={handleNext}>
                                    Next Section
                                    <ArrowRight className="h-4 w-4 ml-2" />
                                </OceanButton>
                            </div>
                        </div>
                    )}

                    {/* STEP 3: MEDICAL & EMERGENCY */}
                    {step === 3 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="flex items-center gap-2 mb-2">
                                <HeartPulse className="h-5 w-5 text-primary" />
                                <h2 className="text-xl font-bold text-white">Health & Emergency</h2>
                            </div>

                            <div className="space-y-3">
                                <p className="text-sm text-white/50 mb-2">Have you ever had or do you currently have any of the following?</p>
                                {[
                                    { key: 'medical_heart_condition', label: 'Heart condition or history of heart surgery' },
                                    { key: 'medical_respiratory_condition', label: 'Respiratory problems (Asthma, Lung Surgery, etc)' },
                                    { key: 'medical_ear_problems', label: 'Ear or Sinus problems' },
                                    { key: 'medical_diabetes', label: 'Diabetes' },
                                    { key: 'medical_epilepsy', label: 'Epilepsy or history of seizures' },
                                    { key: 'medical_medications', label: 'Currently taking any medications' }
                                ].map((q) => (
                                    <label key={q.key} className="flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-xl cursor-pointer hover:bg-white/10 transition-all">
                                        <span className="text-sm text-white/70 pr-4">{q.label}</span>
                                        <input
                                            type="checkbox"
                                            checked={!!(formData as any)[q.key]}
                                            onChange={(e) => setFormData({ ...formData, [q.key]: e.target.checked })}
                                            className="w-5 h-5 rounded border-white/20 bg-white/5 text-primary focus:ring-primary/60"
                                        />
                                    </label>
                                ))}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-white/70">Emergency Contact Name *</label>
                                <input
                                    required
                                    type="text"
                                    placeholder="Name of contact"
                                    value={formData.emergency_contact_name}
                                    onChange={(e) => setFormData({ ...formData, emergency_contact_name: e.target.value })}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/20 focus:ring-2 focus:ring-primary/60 outline-none"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-white/70">Emergency Contact Phone *</label>
                                <input
                                    required
                                    type="tel"
                                    placeholder="+1..."
                                    value={formData.emergency_contact_phone}
                                    onChange={(e) => setFormData({ ...formData, emergency_contact_phone: e.target.value })}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/20 focus:ring-2 focus:ring-primary/60 outline-none"
                                />
                            </div>

                            <div className="pt-4 flex justify-between">
                                <OceanButton type="button" variant="secondary" onClick={handleBack}>
                                    <ArrowLeft className="h-4 w-4 mr-2" />
                                    Back
                                </OceanButton>
                                <OceanButton type="submit" disabled={submitting}>
                                    {submitting ? 'Submitting...' : 'Finish Registration'}
                                    {!submitting && <ShieldCheck className="h-4 w-4 ml-2" />}
                                </OceanButton>
                            </div>
                        </div>
                    )}
                </form>
            </OceanCard>

            <div className="mt-8 text-center text-white/20 text-xs flex items-center justify-center gap-2">
                <ShieldCheck className="h-3 w-3" />
                <span>256-bit encrypted secure connection</span>
            </div>
        </div>
    )
}
