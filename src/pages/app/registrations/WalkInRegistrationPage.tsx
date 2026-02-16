import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { OceanCard, OceanButton, OceanBadge, OceanPageHeader, OceanFilterTabs } from '../../../components/ocean'
import {
    ArrowLeft, Save, User, MapPin, Calendar, HeartPulse,
    ShieldCheck, Mail, Phone, Info, Briefcase, Anchor,
    CreditCard, Activity, CheckSquare, Settings, AlertTriangle,
    Shield
} from 'lucide-react'
import { createWalkInRegistration } from '../../../lib/api/registrations'
import { tenantApi } from '../../../lib/api/tenant'
import { toast } from 'react-hot-toast'
import type { WalkInRegistrationFormData, DiverStatus, MedicalQuestions } from '../../../types/registrations'
import { MedicalQuestionnaireModal } from '../../../components/registrations/MedicalQuestionnaireModal'
import { WaiverSignatureModal } from '../../../components/registrations/WaiverSignatureModal'

const INITIAL_MEDICAL: MedicalQuestions = {
    q1_lungs_heart_covid: false,
    q2_over_45: false,
    q3_exercise_struggle: false,
    q4_eyes_ears_sinus: false,
    q5_surgery_12m: false,
    q6_neurologic: false,
    q7_psychological: false,
    q8_back_hernia_diabetes: false,
    q9_stomach_intestine: false,
    q10_medications: false,
    other_condition_details: '',
}

const INITIAL_FORM: WalkInRegistrationFormData = {
    first_name: '',
    last_name: '',
    full_name: '',
    date_of_birth: '',
    nationality: '',
    email: '',
    phone: '',
    whatsapp: '',
    address: '',
    country_of_residence: '',
    emergency_contact_name: '',
    emergency_contact_relationship: '',
    emergency_contact_phone: '',
    emergency_contact_email: '',
    diver_status: 'certified',
    cert_agency: 'PADI',
    cert_level: '',
    cert_number: '',
    last_dive_date: '',
    total_dives: '',
    nitrox_certified: false,
    max_depth_experience_m: '',
    medical_questions: INITIAL_MEDICAL,
    medical_requires_doctor: false,
    medical_filled: false,
    waiver_signed: false,
    waiver_signature_name: '',
    waiver_signed_at: null,
    arrival_date: new Date().toISOString().split('T')[0],
    departure_date: '',
    interests: [],
    hotel_name: '',
    pickup_location: '',
    internal_notes: '',
    gear: {
        height_cm: '',
        weight_kg: '',
        wetsuit_size: '',
        bcd_size: '',
        fins_size: '',
        mask_prescription: '',
    },
    isIncompleteMode: true,
}

export function WalkInRegistrationPage() {
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState<WalkInRegistrationFormData>(INITIAL_FORM)
    const [isMedicalModalOpen, setIsMedicalModalOpen] = useState(false)
    const [isWaiverModalOpen, setIsWaiverModalOpen] = useState(false)
    const [centerName, setCenterName] = useState('Dive Center')

    useEffect(() => {
        tenantApi.getMyProfileState().then(res => {
            if (res.myDiveCenter) {
                setCenterName(res.myDiveCenter.name)
            }
        })
    }, [])

    // Completion Meter calculation
    const completionPercentage = useMemo(() => {
        let fields = 0
        let filled = 0

        if (formData.isIncompleteMode) {
            fields = 3 // full_name, (email or phone)
            if (formData.full_name) filled++
            if (formData.email || formData.phone) filled++
            // weighted
            return Math.min(100, Math.round((filled / 2) * 100))
        } else {
            const requiredFields = [
                'first_name', 'last_name', 'date_of_birth',
                'emergency_contact_name', 'emergency_contact_phone',
                'diver_status'
            ]
            fields = requiredFields.length
            requiredFields.forEach(f => {
                if (formData[f as keyof WalkInRegistrationFormData]) filled++
            })
            if (formData.medical_filled) filled++
            fields++
            return Math.round((filled / fields) * 100)
        }
    }, [formData])

    const handleSaveMedical = (medical: MedicalQuestions) => {
        // PADI 2020 Logic:
        // 1. Direct flags on Page 1 (Q3, Q5, Q10)
        let needsReview = medical.q3_exercise_struggle || medical.q5_surgery_12m || medical.q10_medications;

        // 2. Flags in boxes
        if (!needsReview) {
            const boxes = ['box_a', 'box_b', 'box_c', 'box_d', 'box_e', 'box_f', 'box_g'] as const;
            for (const boxKey of boxes) {
                const boxData = medical[boxKey];
                if (boxData && Object.values(boxData).some(v => v === true)) {
                    needsReview = true;
                    break;
                }
            }
        }

        setFormData(prev => ({
            ...prev,
            medical_questions: medical,
            medical_filled: true,
            medical_requires_doctor: needsReview
        }))
        setIsMedicalModalOpen(false)
    }

    const handleSignWaiver = (name: string, image: string) => {
        setFormData(prev => ({
            ...prev,
            waiver_signed: true,
            waiver_signature_name: name,
            waiver_signature_image: image,
            waiver_signed_at: new Date().toISOString()
        }))
        setIsWaiverModalOpen(false)
    }

    const toggleInterest = (interest: string) => {
        setFormData(prev => ({
            ...prev,
            interests: prev.interests.includes(interest)
                ? prev.interests.filter(i => i !== interest)
                : [...prev.interests, interest]
        }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // Validation
        if (formData.isIncompleteMode) {
            if (!formData.full_name) return toast.error('Full name is required')
            if (!formData.email && !formData.phone) return toast.error('Email or Phone is required')
        } else {
            if (!formData.first_name || !formData.last_name) return toast.error('First and Last name are required')
            if (!formData.date_of_birth) return toast.error('Date of birth is required')
            if (!formData.emergency_contact_phone) return toast.error('Emergency contact phone is required')
            if (formData.diver_status === 'certified' && !formData.cert_level) return toast.error('Certification level is required for certified divers')
        }

        try {
            setLoading(true)
            const result = await createWalkInRegistration(formData)

            if (result.success) {
                toast.success(result.matched_existing_customer
                    ? 'Registration complete (customer matched)'
                    : 'Registration complete (new customer created)')
                navigate(`/app/customers/${result.customer_id}`)
            }
        } catch (error: any) {
            toast.error(error.message || 'Failed to complete registration')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Walk-In"
                description="Registration Desk"
                onBack={() => navigate(-1)}
                actions={
                    <OceanFilterTabs
                        tabs={[
                            { value: 'fast', label: 'Fast Mode', icon: Info },
                            { value: 'full', label: 'Full Mode', icon: CheckSquare }
                        ]}
                        activeTab={formData.isIncompleteMode ? 'fast' : 'full'}
                        onTabChange={(val) => setFormData(prev => ({ ...prev, isIncompleteMode: val === 'fast' }))}
                    />
                }
            />

            {/* Completion Meter */}
            <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mb-8">
                <div
                    className="h-full bg-primary transition-all duration-500 shadow-[0_0_12px_rgba(0,166,215,0.5)]"
                    style={{ width: `${completionPercentage}%` }}
                />
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-6">
                <div className="space-y-6">
                    {/* Guest Details */}
                    <OceanCard className="p-4 md:p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <User className="h-5 w-5 text-primary" />
                            <h2 className="text-lg font-semibold text-white">Guest Details</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {formData.isIncompleteMode ? (
                                <div className="md:col-span-2 space-y-2">
                                    <label className="text-xs font-medium text-white/50 uppercase tracking-wider pl-1">Full Name *</label>
                                    <input
                                        required
                                        type="text"
                                        value={formData.full_name}
                                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                        placeholder="Full legal name"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                                    />
                                </div>
                            ) : (
                                <>
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-white/50 uppercase tracking-wider pl-1">First Name *</label>
                                        <input
                                            required
                                            type="text"
                                            value={formData.first_name}
                                            onChange={(e) => setFormData({ ...formData, first_name: e.target.value, full_name: `${e.target.value} ${formData.last_name}`.trim() })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-white/50 uppercase tracking-wider pl-1">Last Name *</label>
                                        <input
                                            required
                                            type="text"
                                            value={formData.last_name}
                                            onChange={(e) => setFormData({ ...formData, last_name: e.target.value, full_name: `${formData.first_name} ${e.target.value}`.trim() })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                                        />
                                    </div>
                                </>
                            )}

                            <div className="space-y-2">
                                <label className="text-xs font-medium text-white/50 uppercase tracking-wider pl-1">Date of Birth {!formData.isIncompleteMode && "*"}</label>
                                <input
                                    type="date"
                                    required={!formData.isIncompleteMode}
                                    value={formData.date_of_birth}
                                    onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-medium text-white/50 uppercase tracking-wider pl-1">Nationality</label>
                                <input
                                    type="text"
                                    value={formData.nationality}
                                    onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                                    placeholder="Country of passport"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-medium text-white/50 uppercase tracking-wider pl-1">Email *</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                                    <input
                                        type="email"
                                        required={!formData.phone}
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 pl-10 text-white focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-medium text-white/50 uppercase tracking-wider pl-1">Phone / WhatsApp</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                                    <input
                                        type="tel"
                                        required={!formData.email}
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 pl-10 text-white focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                                    />
                                </div>
                            </div>
                        </div>
                    </OceanCard>

                    {/* Emergency Contact */}
                    {!formData.isIncompleteMode && (
                        <OceanCard className="p-4 md:p-6">
                            <div className="flex items-center gap-3 mb-6">
                                <ShieldCheck className="h-5 w-5 text-primary" />
                                <h2 className="text-lg font-semibold text-white">Emergency Contact</h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-medium text-white/50 uppercase tracking-wider pl-1">Contact Name *</label>
                                    <input
                                        required
                                        type="text"
                                        value={formData.emergency_contact_name}
                                        onChange={(e) => setFormData({ ...formData, emergency_contact_name: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-medium text-white/50 uppercase tracking-wider pl-1">Phone Number *</label>
                                    <input
                                        required
                                        type="tel"
                                        value={formData.emergency_contact_phone}
                                        onChange={(e) => setFormData({ ...formData, emergency_contact_phone: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                                    />
                                </div>
                            </div>
                        </OceanCard>
                    )}

                    {/* Diver Status */}
                    <OceanCard className="p-4 md:p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <Anchor className="h-5 w-5 text-primary" />
                            <h2 className="text-lg font-semibold text-white">Diver Status & Certification</h2>
                        </div>

                        <div className="space-y-6">
                            <div className="flex flex-wrap gap-2">
                                {(['certified', 'student_course', 'discover_scuba', 'snorkeler'] as DiverStatus[]).map((status) => (
                                    <button
                                        key={status}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, diver_status: status })}
                                        className={`h-11 px-5 rounded-xl text-sm font-medium border transition-all duration-300 ${formData.diver_status === status
                                            ? 'bg-primary/10 border-primary text-primary shadow-[0_0_15px_rgba(0,166,215,0.3)]'
                                            : 'bg-white/5 border-white/10 text-white/30 hover:text-white hover:border-white/20'
                                            }`}
                                    >
                                        <span className="capitalize">{status.replace('_', ' ')}</span>
                                    </button>
                                ))}
                            </div>

                            {formData.diver_status === 'certified' ? (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-white/5 border border-white/10 rounded-2xl">
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-white/50 uppercase tracking-wider">Agency</label>
                                        <select
                                            value={formData.cert_agency}
                                            onChange={(e) => setFormData({ ...formData, cert_agency: e.target.value })}
                                            className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-2.5 text-white text-sm outline-none focus:ring-1 focus:ring-primary"
                                        >
                                            <option value="PADI">PADI</option>
                                            <option value="SSI">SSI</option>
                                            <option value="NAUI">NAUI</option>
                                            <option value="CMAS">CMAS</option>
                                            <option value="BSAC">BSAC</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-white/50 uppercase tracking-wider">Level {!formData.isIncompleteMode && "*"}</label>
                                        <input
                                            type="text"
                                            required={!formData.isIncompleteMode}
                                            placeholder="e.g. AOW"
                                            value={formData.cert_level}
                                            onChange={(e) => setFormData({ ...formData, cert_level: e.target.value })}
                                            className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-2.5 text-white text-sm outline-none focus:ring-1 focus:ring-primary"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-white/50 uppercase tracking-wider">Last Dive</label>
                                        <input
                                            type="date"
                                            value={formData.last_dive_date}
                                            onChange={(e) => setFormData({ ...formData, last_dive_date: e.target.value })}
                                            className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-2.5 text-white text-sm outline-none focus:ring-1 focus:ring-primary"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm text-white/40 pl-1">Certification details not required for this status.</p>
                            )}
                        </div>
                    </OceanCard>

                    {/* Medical & Liability */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <OceanCard className="p-4 md:p-6 flex flex-col justify-between border-primary/10">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <HeartPulse className="h-5 w-5 text-primary" />
                                    <h2 className="text-lg font-semibold text-white">Medical Info</h2>
                                </div>
                                <div className="mb-6">
                                    {formData.medical_filled ? (
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2">
                                                <OceanBadge variant={formData.medical_requires_doctor ? 'danger' : 'success'}>
                                                    {formData.medical_requires_doctor ? 'Needs Review' : 'All Clear'}
                                                </OceanBadge>
                                                <OceanBadge variant="success">Signed</OceanBadge>
                                            </div>
                                            <span className="text-[10px] text-white/30 truncate">
                                                By {formData.medical_questions.participant_signature || formData.full_name}
                                            </span>
                                        </div>
                                    ) : (
                                        <OceanBadge variant="secondary">Not Filled</OceanBadge>
                                    )}
                                </div>
                            </div>
                            <OceanButton
                                variant="primary"
                                className="w-full text-sm font-medium"
                                onClick={(e) => { e.preventDefault(); setIsMedicalModalOpen(true); }}
                            >
                                {formData.medical_filled ? 'Edit Questionnaire' : 'Fill Questionnaire'}
                            </OceanButton>
                        </OceanCard>

                        <OceanCard className="p-4 md:p-6 flex flex-col justify-between border-primary/10">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <Shield className="h-5 w-5 text-primary" />
                                    <h2 className="text-lg font-semibold text-white">Digital Waiver</h2>
                                </div>
                                <div className="mb-6">
                                    {formData.waiver_signed ? (
                                        <div className="flex flex-col gap-1">
                                            <OceanBadge variant="success">Signed</OceanBadge>
                                            <span className="text-[10px] text-white/30 truncate">By {formData.waiver_signature_name}</span>
                                        </div>
                                    ) : (
                                        <OceanBadge variant="secondary">Not Signed</OceanBadge>
                                    )}
                                </div>
                            </div>
                            <OceanButton
                                variant="primary"
                                className="w-full text-sm font-medium"
                                onClick={(e) => { e.preventDefault(); setIsWaiverModalOpen(true); }}
                            >
                                {formData.waiver_signed ? 'Change Signature' : 'Sign Disclaimer'}
                            </OceanButton>
                        </OceanCard>
                    </div>
                </div>

                <div className="space-y-6">
                    {/* Visit Sidebar */}
                    <OceanCard className="p-4 md:p-6 bg-primary/5 border-primary/20">
                        <div className="flex items-center gap-2 mb-4">
                            <Calendar className="h-5 w-5 text-primary" />
                            <h2 className="text-lg font-semibold text-white">Visit Plan</h2>
                        </div>
                        <div className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-white/40 uppercase">Arrival</label>
                                <input
                                    type="date"
                                    value={formData.arrival_date}
                                    onChange={(e) => setFormData({ ...formData, arrival_date: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-white text-sm"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-white/40 uppercase">Interest</label>
                                <div className="flex flex-wrap gap-2">
                                    {['fun_dives', 'courses', 'snorkeling'].map(i => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => toggleInterest(i)}
                                            className={`px-2 py-1 rounded-md text-[10px] uppercase font-bold transition-all border ${formData.interests.includes(i)
                                                ? 'bg-primary/20 border-primary/40 text-primary'
                                                : 'bg-white/5 border-white/5 text-white/30'
                                                }`}
                                        >
                                            {i.replace('_', ' ')}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-white/40 uppercase">Internal Notes</label>
                                <textarea
                                    value={formData.internal_notes}
                                    onChange={(e) => setFormData({ ...formData, internal_notes: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-white text-sm h-24"
                                    placeholder="Add notes..."
                                />
                            </div>
                        </div>
                    </OceanCard>

                    {/* Gear Snapshot Sidebar */}
                    <OceanCard className="p-4 md:p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Settings className="h-5 w-5 text-primary" />
                            <h2 className="text-lg font-semibold text-white">Gear Snapshot</h2>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-white/40 uppercase">Wetsuit</label>
                                <select
                                    value={formData.gear.wetsuit_size}
                                    onChange={(e) => setFormData({ ...formData, gear: { ...formData.gear, wetsuit_size: e.target.value } })}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white text-xs outline-none"
                                >
                                    <option value="" className="bg-slate-900 text-white">Size</option>
                                    {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(s => <option key={s} value={s} className="bg-slate-900 text-white">{s}</option>)}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-white/40 uppercase">BCD</label>
                                <select
                                    value={formData.gear.bcd_size}
                                    onChange={(e) => setFormData({ ...formData, gear: { ...formData.gear, bcd_size: e.target.value } })}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white text-xs outline-none"
                                >
                                    <option value="" className="bg-slate-900 text-white">Size</option>
                                    {['XS', 'S', 'M', 'L', 'XL'].map(s => <option key={s} value={s} className="bg-slate-900 text-white">{s}</option>)}
                                </select>
                            </div>
                        </div>
                    </OceanCard>

                    {/* Warnings */}
                    {Object.values(formData.medical_questions).some(v => v === true) && (
                        <div className="p-3 bg-danger/10 border border-danger/20 rounded-xl flex gap-2 text-danger text-[10px] font-bold uppercase tracking-wider">
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            <span>Medical review required</span>
                        </div>
                    )}

                    {/* Actions - Standardized Sizing & Content */}
                    <div className="pt-6 space-y-3">
                        <OceanButton
                            type="submit"
                            className="w-full font-medium shadow-primary/25 active:scale-95 transition-all"
                            disabled={loading}
                        >
                            {loading ? 'Processing...' : 'Complete Entry'}
                        </OceanButton>
                        <OceanButton
                            type="button"
                            variant="ghost"
                            className="w-full text-white/40 hover:text-white text-sm font-medium"
                            onClick={() => navigate(-1)}
                        >
                            Discard Draft
                        </OceanButton>
                    </div>
                </div>
            </form>

            {/* Modals */}
            <MedicalQuestionnaireModal
                isOpen={isMedicalModalOpen}
                initialData={formData.medical_questions}
                participantName={formData.full_name}
                birthDate={formData.date_of_birth}
                onClose={() => setIsMedicalModalOpen(false)}
                onSave={handleSaveMedical}
            />

            <WaiverSignatureModal
                isOpen={isWaiverModalOpen}
                userName={formData.full_name}
                centerName={centerName}
                onClose={() => setIsWaiverModalOpen(false)}
                onSign={handleSignWaiver}
            />
        </div>
    )
}
