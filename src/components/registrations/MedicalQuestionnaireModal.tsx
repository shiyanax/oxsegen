import React, { useState, useMemo } from 'react'
import { X, Check, AlertCircle, ChevronRight, ChevronLeft, Info, FileText, Download, UserCheck, HeartPulse, Shield, ChevronDown } from 'lucide-react'
import { OceanCard, OceanButton, OceanBadge, OceanSignaturePad } from '../ocean'
import type { MedicalQuestions } from '../../types/registrations'

interface MedicalQuestionnaireModalProps {
    isOpen: boolean
    onClose: () => void
    initialData: MedicalQuestions
    onSave: (data: MedicalQuestions) => void
    participantName?: string
    birthDate?: string
}

const PAGE1_QUESTIONS = [
    { id: 'q1_lungs_heart_covid', label: 'I have had problems with my lungs/breathing, heart, blood, or have been diagnosed with COVID-19.', box: 'a' },
    { id: 'q2_over_45', label: 'I am over 45 years of age.', box: 'b' },
    { id: 'q3_exercise_struggle', label: 'I struggle to perform moderate exercise (e.g., walk 1.6km in 14 mins or swim 200m without resting), OR have been unable to participate in normal physical activity due to fitness or health reasons within the past 12 months.', physician: true },
    { id: 'q4_eyes_ears_sinus', label: 'I have had problems with my eyes, ears, or nasal passages/sinuses.', box: 'c' },
    { id: 'q5_surgery_12m', label: 'I have had surgery within the last 12 months, OR I have ongoing problems related to past surgery.', physician: true },
    { id: 'q6_neurologic', label: 'I have had problems with my eyes, ears, or nasal passages/sinuses.', box: 'd' },
    { id: 'q7_psychological', label: 'I have had surgery within the last 12 months, OR I have ongoing problems related to past surgery.', box: 'e' },
    { id: 'q8_back_hernia_diabetes', label: 'I have had problems with my eyes, ears, or nasal passages/sinuses.', box: 'f' },
    { id: 'q9_stomach_intestine', label: 'I have had surgery within the last 12 months, OR I have ongoing problems related to past surgery.', box: 'g' },
    { id: 'q10_medications', label: 'I am taking prescription medications (other than birth control or anti-malarial).', physician: true },
]

const BOX_QUESTIONS = {
    a: {
        title: 'Box A - Lungs, Heart, Covid',
        questions: [
            { id: 'chest_surgery', label: 'Chest surgery, heart surgery, or heart valve surgery.' },
            { id: 'asthma_wheezing', label: 'Asthma, wheezing, severe allergies, hay fever, or congested airways within the last 12 months.' },
            { id: 'heart_condition', label: 'Heart disease, heart attack, stroke, or heart condition.' },
            { id: 'bronchitis_emphysema', label: 'Recurrent bronchitis, emphysema, or other lung disease.' },
            { id: 'covid_19', label: 'COVID-19 diagnosis within the last 12 months.' },
        ]
    },
    b: {
        title: 'Box B - Over 45',
        questions: [
            { id: 'smokes', label: 'I currently smoke tobacco or use nicotine products.' },
            { id: 'high_cholesterol', label: 'High cholesterol level.' },
            { id: 'high_blood_pressure', label: 'High blood pressure.' },
            { id: 'family_history_heart', label: 'Family history of sudden death or heart disease.' },
        ]
    },
    c: {
        title: 'Box C - Eyes, Ears, Sinus',
        questions: [
            { id: 'sinus_surgery', label: 'Sinus surgery within the last 6 months.' },
            { id: 'ear_disease', label: 'Ear disease or ear surgery, hearing loss, or problems with balance.' },
            { id: 'sinusitis', label: 'Recurrent sinusitis within the last 12 months.' },
            { id: 'eye_surgery', label: 'Eye surgery within the last 3 months.' },
        ]
    },
    d: {
        title: 'Box D - Neurologic',
        questions: [
            { id: 'head_injury', label: 'Head injury with loss of consciousness within the last 5 years.' },
            { id: 'neurologic_disease', label: 'Persistent neurologic injury or disease.' },
            { id: 'migraines', label: 'Recurrent migraine headaches, or take medications to prevent them.' },
            { id: 'blackouts_fainting', label: 'Blackouts or fainting (full or partial loss of consciousness).' },
            { id: 'epilepsy_seizures', label: 'Epilepsy, seizures, or convulsions, OR take medications to prevent them.' },
        ]
    },
    e: {
        title: 'Box E - Psychological',
        questions: [
            { id: 'psychological_treatment', label: 'Medical/psychiatric treatment for behavioral health or psychological problems.' },
            { id: 'depression_suicidal', label: 'Major depression, suicidal ideation, panic attacks, or uncontrolled bipolar disorder.' },
            { id: 'mental_health_condition', label: 'Diagnosed mental health condition or learning/developmental disorder requiring ongoing care.' },
            { id: 'addiction_drugs_alcohol', label: 'Addiction to drugs or alcohol requiring treatment within the last 5 years.' },
        ]
    },
    f: {
        title: 'Box F - Back, Hernia, Ulcers, Diabetes',
        questions: [
            { id: 'back_problems', label: 'Recurrent back problems in the last 6 months limiting everyday activity.' },
            { id: 'spinal_surgery', label: 'Back or spinal surgery within the last 12 months.' },
            { id: 'diabetes', label: 'Diabetes (drug or diet controlled) or gestational diabetes within last 12 months.' },
            { id: 'hernia', label: 'An uncorrected hernia that limits my physical abilities.' },
            { id: 'ulcers', label: 'Active or untreated ulcers or ulcer surgery within the last 6 months.' },
        ]
    },
    g: {
        title: 'Box G - Stomach, Intestine',
        questions: [
            { id: 'ostomy_surgery', label: 'Ostomy surgery without medical clearance for physical activity.' },
            { id: 'dehydration', label: 'Dehydration requiring medical intervention within the last 7 days.' },
            { id: 'stomach_ulcers', label: 'Active or untreated stomach or intestinal ulcers or surgery within last 6 months.' },
            { id: 'heartburn_reflux', label: 'Frequent heartburn, regurgitation, or GERD.' },
            { id: 'colitis_crohns', label: 'Active or uncontrolled ulcerative colitis or Crohn’s disease.' },
            { id: 'bariatric_surgery', label: 'Bariatric surgery within the last 12 months.' },
        ]
    }
}

export function MedicalQuestionnaireModal({ isOpen, onClose, initialData, onSave, participantName, birthDate }: MedicalQuestionnaireModalProps) {
    const [data, setData] = useState<MedicalQuestions>(initialData)
    const [page, setPage] = useState<'screening' | 'declaration' | 'result'>('screening')

    const activeBoxes = useMemo(() => {
        return PAGE1_QUESTIONS
            .filter(q => q.box && data[q.id as keyof MedicalQuestions] === true)
            .map(q => q.box as string)
    }, [data])

    const requiresDoctor = useMemo(() => {
        // P1 direct flags
        if (data.q3_exercise_struggle || data.q5_surgery_12m || data.q10_medications) return true

        // Boxes
        const boxes = ['box_a', 'box_b', 'box_c', 'box_d', 'box_e', 'box_f', 'box_g'] as const
        for (const b of boxes) {
            const bData = data[b]
            if (bData && Object.values(bData).some(v => v === true)) return true
        }
        return false
    }, [data])

    const handleToggleBox = (boxId: string, qId: string) => {
        const boxKey = `box_${boxId}` as keyof MedicalQuestions
        const currentBox = (data[boxKey] as any) || {}
        setData(prev => ({
            ...prev,
            [boxKey]: {
                ...currentBox,
                [qId]: !currentBox[qId]
            }
        }))
    }

    const handleNext = () => {
        if (page === 'screening') {
            setPage('declaration')
        } else if (page === 'declaration') {
            if (!data.participant_signature?.trim()) return

            if (requiresDoctor) {
                setPage('result')
            } else {
                onSave(data)
            }
        } else {
            onSave(data)
        }
    }

    const handleBack = () => {
        if (page === 'declaration') {
            setPage('screening')
        } else if (page === 'result') {
            setPage('declaration')
        }
    }

    if (!isOpen) return null

    return (
        <div className="printable-modal-wrapper fixed inset-0 z-[100] flex items-center justify-center p-4 print:p-0 print:static print:block">
            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    @page { margin: 1cm; size: auto; }
                    html, body, #root, #root > div { visibility: hidden !important; height: auto !important; }
                    .printable-modal-wrapper, .printable-modal, .printable-modal * { visibility: visible !important; }
                    .printable-modal-wrapper { position: absolute !important; left: 0; top: 0; width: 100%; display: block !important; padding: 0 !important; }
                    .printable-modal { background: white !important; color: black !important; width: 100% !important; max-width: none !important; position: static !important; box-shadow: none !important; border: none !important; }
                    .print\\:hidden { display: none !important; }
                    .print\\:block { display: block !important; }
                    .status-box { border: 1pt solid #000; padding: 2pt 6pt; font-size: 8pt; font-weight: bold; margin-left: auto; }
                    .status-yes { background: #000 !important; color: #fff !important; }
                    .status-no { color: #000 !important; }
                    .meta-label { font-size: 7pt; font-weight: 800; text-transform: uppercase; color: #666; margin-bottom: 2pt; }
                    .question-text { font-size: 9pt; line-height: 1.3; }
                    .sub-question-text { font-size: 8pt; color: #333; }
                }
            `}} />
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm print:hidden" onClick={onClose} />

            <OceanCard className="printable-modal relative w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border-primary/20 bg-slate-900/95">
                {/* Header */}
                <div className="p-4 md:p-6 border-b border-white/10 flex items-center justify-between bg-white/5 print:hidden">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <HeartPulse className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white uppercase tracking-tight">Diver Medical</h2>
                            <p className="text-[10px] text-white/50 uppercase tracking-widest font-black">Intelligent Inline Form</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                        <X className="h-5 w-5 text-white/60" />
                    </button>
                </div>

                {/* Print Header */}
                <div className="hidden print:block p-6 border-b-2 border-black">
                    <h1 className="text-2xl font-black uppercase tracking-tighter text-center">Diver Medical Participant Questionnaire</h1>
                    <div className="grid grid-cols-3 gap-8 mt-6">
                        <div>
                            <p className="meta-label">Participant Name</p>
                            <p className="font-bold text-sm">{participantName}</p>
                        </div>
                        <div>
                            <p className="meta-label">Birthdate</p>
                            <p className="font-bold text-sm">{birthDate || 'Not specified'}</p>
                        </div>
                        <div>
                            <p className="meta-label">Date</p>
                            <p className="font-bold text-sm">{new Date().toLocaleDateString('en-GB')}</p>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10 print:overflow-visible print:p-6">
                    {page === 'screening' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-300">
                            <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl flex gap-3">
                                <Info className="h-5 w-5 text-primary shrink-0" />
                                <p className="text-xs text-white/70 leading-relaxed font-medium">
                                    Please answer the following questions on your past or present medical history with a <span className="text-white font-bold">YES</span> or <span className="text-white font-bold">NO</span>. If you are not sure, answer YES.
                                </p>
                            </div>

                            <div className="space-y-4">
                                {PAGE1_QUESTIONS.map((q) => {
                                    const isP1Checked = data[q.id as keyof MedicalQuestions] === true
                                    const boxData = q.box ? (BOX_QUESTIONS as any)[q.box] : null

                                    return (
                                        <div key={q.id} className="space-y-3">
                                            <div className="flex flex-col gap-3">
                                                <div
                                                    onClick={() => setData(prev => ({ ...prev, [q.id]: !isP1Checked }))}
                                                    className={`flex items-start justify-between gap-4 p-4 rounded-2xl border transition-all cursor-pointer print:p-0 print:border-none print:bg-transparent ${isP1Checked
                                                        ? 'bg-primary/15 border-primary shadow-[0_0_15px_rgba(0,166,215,0.2)]'
                                                        : 'bg-white/5 border-white/5 hover:border-white/10'
                                                        }`}
                                                >
                                                    <div className="flex-1">
                                                        <p className="text-sm font-semibold text-white/90 print:question-text">{q.label}</p>
                                                    </div>
                                                    <div className={`mt-0.5 h-6 w-12 rounded-full relative shrink-0 transition-colors print:hidden ${isP1Checked ? 'bg-primary shadow-[0_0_10px_rgba(0,166,215,0.5)]' : 'bg-white/10'}`}>
                                                        <div className={`absolute top-1 h-4 w-4 bg-white rounded-full shadow-sm transition-all ${isP1Checked ? 'left-7' : 'left-1'}`} />
                                                    </div>
                                                </div>

                                                {/* Inline Dropdown (Box Questions) */}
                                                {isP1Checked && boxData && (
                                                    <div className="ml-4 pl-4 border-l-2 border-primary/30 space-y-3 py-2 animate-in slide-in-from-top-2 duration-300 print:ml-8 print:border-l-1 print:border-gray-200 print:space-y-4 print:mt-4 print:pt-2">
                                                        {boxData.questions.map((subQ: any) => {
                                                            const boxKey = `box_${q.box}` as keyof MedicalQuestions
                                                            const isSubChecked = (data[boxKey] as any)?.[subQ.id] || false
                                                            return (
                                                                <div
                                                                    key={subQ.id}
                                                                    onClick={() => handleToggleBox(q.box!, subQ.id)}
                                                                    className={`flex items-start justify-between gap-3 p-3 rounded-lg border transition-all cursor-pointer print:p-0 print:border-none print:bg-transparent ${isSubChecked
                                                                        ? 'bg-primary/10 border-primary/40'
                                                                        : 'bg-white/5 border-white/5 hover:border-white/10'
                                                                        }`}
                                                                >
                                                                    <p className="flex-1 text-xs font-medium text-white/80 print:sub-question-text">{subQ.label}</p>
                                                                    <div className={`mt-0.5 h-5 w-10 rounded-full relative shrink-0 transition-colors print:hidden ${isSubChecked ? 'bg-primary' : 'bg-white/10'}`}>
                                                                        <div className={`absolute top-0.5 h-4 w-4 bg-white rounded-full transition-all ${isSubChecked ? 'left-5.5' : 'left-0.5'}`} />
                                                                    </div>
                                                                    <span className={`hidden print:block status-box ${isSubChecked ? 'status-yes' : 'status-no'}`}>
                                                                        {isSubChecked ? 'YES' : 'NO'}
                                                                    </span>
                                                                </div>
                                                            )
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                            <span className={`hidden print:block status-box mt-1 ${isP1Checked ? 'status-yes' : 'status-no'}`}>
                                                {isP1Checked ? 'YES' : 'NO'}
                                            </span>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                    {page === 'declaration' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-4">
                                <div className="flex items-center gap-3 border-b border-white/10 pb-3">
                                    <Shield className="h-5 w-5 text-primary" />
                                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Participant Statement</h3>
                                </div>
                                <p className="text-xs text-white/80 leading-relaxed font-serif">
                                    I have answered all questions honestly, and understand that I accept responsibility for any consequences resulting from any questions I may have answered inaccurately or for my failure to disclose any existing or past health conditions.
                                </p>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest pl-1">Participant Signature (Sign on screen)</label>
                                <OceanSignaturePad
                                    onSave={(dataUrl) => setData(prev => ({ ...prev, participant_signature_image: dataUrl }))}
                                    defaultValue={data.participant_signature_image}
                                    placeholder="Draw your signature here"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest pl-1">Full Name (Printed)</label>
                                    <input
                                        type="text"
                                        placeholder="Type Full Name"
                                        value={data.participant_signature || ''}
                                        onChange={(e) => setData(prev => ({ ...prev, participant_signature: e.target.value }))}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm font-serif focus:outline-none focus:ring-2 focus:ring-primary/40"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest pl-1">Date</label>
                                    <input
                                        type="date"
                                        value={data.participant_date || new Date().toISOString().split('T')[0]}
                                        onChange={(e) => setData(prev => ({ ...prev, participant_date: e.target.value }))}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest pl-1">Instructor Name</label>
                                    <input
                                        type="text"
                                        placeholder="Optional"
                                        value={data.instructor_name || ''}
                                        onChange={(e) => setData(prev => ({ ...prev, instructor_name: e.target.value }))}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest pl-1">Facility Name</label>
                                    <input
                                        type="text"
                                        placeholder="Optional"
                                        value={data.facility_name || ''}
                                        onChange={(e) => setData(prev => ({ ...prev, facility_name: e.target.value }))}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {page === 'result' && (
                        <div className="space-y-8 animate-in zoom-in-95 duration-500 text-center py-6">
                            <div className="inline-flex p-4 bg-red-500/10 rounded-full border border-red-500/20 mb-2">
                                <AlertCircle className="h-12 w-12 text-red-500" />
                            </div>
                            <h3 className="text-2xl font-black text-white uppercase tracking-tight">Doctor Clearance Required</h3>
                            <p className="text-white/60 text-sm max-w-sm mx-auto leading-relaxed">
                                Based on your answers, you must be evaluated by a physician and cleared for diving before participation.
                            </p>

                            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-left space-y-4">
                                <div className="flex items-center gap-3 border-b border-white/10 pb-3">
                                    <FileText className="h-4 w-4 text-primary" />
                                    <span className="text-xs font-bold text-white uppercase">Evaluation Snapshot</span>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-[10px] font-black text-white/40 uppercase">Diver</p>
                                        <p className="text-sm text-white">{participantName}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-white/40 uppercase">Birthdate</p>
                                        <p className="text-sm text-white">{birthDate || 'Not specified'}</p>
                                    </div>
                                </div>
                                <OceanButton variant="outline" className="w-full h-10 border-dashed">
                                    <Download className="h-4 w-4 mr-2" />
                                    Download evaluation PDF
                                </OceanButton>
                            </div>
                        </div>
                    )}

                    <div className="space-y-2 pt-2 print:pt-4 print:border-t print:mt-4 print:border-gray-100">
                        <label className="text-xs font-black text-white/40 uppercase tracking-widest pl-1 print:text-[7pt] print:text-gray-500">
                            Additional Details / Medical Notes
                        </label>
                        <textarea
                            value={data.other_condition_details}
                            onChange={(e) => setData(prev => ({ ...prev, other_condition_details: e.target.value }))}
                            placeholder="Optional medical notes..."
                            className="w-full h-24 bg-white/5 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 print:hidden"
                        />
                        <div className="hidden print:block p-4 bg-gray-50 rounded-xl min-h-[60pt] text-[9pt] border border-gray-100">
                            {data.other_condition_details || 'No additional details provided.'}
                        </div>
                    </div>
                </div>

                {/* Print Signature Block */}
                <div className="hidden print:grid grid-cols-2 gap-12 mt-8 pt-6 border-t border-gray-200">
                    <div className="space-y-4">
                        <p className="meta-label">Participant Signature</p>
                        <div className="border-b border-black h-20 flex items-center justify-start pb-1">
                            {data.participant_signature_image && (
                                <img src={data.participant_signature_image} alt="Signature" style={{ height: '60pt' }} />
                            )}
                        </div>
                        <p className="text-[7px] uppercase tracking-widest text-gray-400 mt-1">Full Legal Name: {data.participant_signature || participantName}</p>
                    </div>
                    <div className="space-y-4">
                        <p className="meta-label">Date signed</p>
                        <p className="text-xl font-sans border-b border-black h-12 flex items-end pb-1 text-black">
                            {data.participant_date || new Date().toLocaleDateString('en-GB')}
                        </p>
                    </div>
                </div>

                <div className="hidden print:block mt-8 text-[7pt] text-gray-400 text-center">
                    This document is a confidential medical record. Information contained herein is for use only by dive training staff and medical professionals.
                </div>

                {/* Footer */}
                <div className="p-4 md:p-6 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white/5 print:hidden">
                    <div className="order-2 sm:order-1">
                        {page !== 'screening' ? (
                            <OceanButton variant="ghost" onClick={handleBack} className="w-full sm:w-auto">
                                Previous
                            </OceanButton>
                        ) : (
                            <OceanButton variant="ghost" onClick={onClose} className="w-full sm:w-auto">
                                Cancel
                            </OceanButton>
                        )}
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 order-1 sm:order-2">
                        <OceanButton variant="outline" className="hidden md:flex" onClick={() => window.print()}>
                            Preview PDF
                        </OceanButton>
                        <OceanButton
                            onClick={handleNext}
                            className="w-full sm:w-auto"
                        >
                            {page === 'screening' ? (
                                'Confirm Answers'
                            ) : page === 'declaration' && requiresDoctor ? (
                                'View Summary'
                            ) : (
                                'Save'
                            )}
                        </OceanButton>
                    </div>
                </div>
            </OceanCard >
        </div >
    )
}
