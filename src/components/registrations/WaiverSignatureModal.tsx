import React, { useState } from 'react'
import { X, Check, Shield, FileText, Download } from 'lucide-react'
import { OceanCard, OceanButton, OceanBadge, OceanSignaturePad } from '../ocean'

interface WaiverSignatureModalProps {
    isOpen: boolean
    onClose: () => void
    userName: string
    centerName: string
    onSign: (name: string, image: string) => void
}

export function WaiverSignatureModal({ isOpen, onClose, userName, centerName, onSign }: WaiverSignatureModalProps) {
    const [typedSignature, setTypedSignature] = useState(userName || '')
    const [signatureImage, setSignatureImage] = useState('')
    const [agreed, setAgreed] = useState(false)

    if (!isOpen) return null

    const handleSign = () => {
        if (!agreed) return
        if (!typedSignature.trim()) return
        onSign(typedSignature, signatureImage) // signatureImage can be empty
    }

    const todayDate = new Date().toLocaleDateString('en-GB') // Day/Month/Year

    return (
        <div className="printable-modal-wrapper fixed inset-0 z-[100] flex items-center justify-center p-4 print:p-0 print:static print:block">
            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    @page {
                        margin: 1.5cm !important;
                        size: auto;
                    }

                    /* Root Reset */
                    * { 
                        box-sizing: border-box !important;
                        -webkit-print-color-adjust: exact !important; 
                        print-color-adjust: exact !important; 
                    }

                    /* Hide EVERYTHING on the page by default */
                    html, body, #root, #root > div {
                        margin: 0 !important;
                        padding: 0 !important;
                        height: auto !important;
                        visibility: hidden !important;
                    }
                    /* Re-enable visibility specifically for our printable modal */
                    .printable-modal-wrapper, 
                    .printable-modal-wrapper *,
                    .printable-modal,
                    .printable-modal * {
                        visibility: visible !important;
                    }
                    /* Force the wrapper and modal to be top-left and full width */
                    .printable-modal-wrapper {
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        display: block !important;
                        visibility: visible !important;
                        padding: 0 !important;
                    }

                    .printable-modal {
                        font-family: 'Times New Roman', serif !important;
                        width: 100% !important;
                        max-width: none !important;
                        color: black !important;
                        background: white !important;
                        position: static !important;
                        display: block !important;
                        padding: 0 10pt !important; /* Safety padding for borders */
                        margin: 0 !important;
                        box-shadow: none !important;
                        border: none !important;
                        height: auto !important;
                        max-height: none !important;
                        overflow: visible !important;
                    }

                    .printable-modal h1 { 
                        font-family: 'Inter', sans-serif !important;
                        font-size: 20pt !important; 
                        font-weight: 900 !important;
                        text-transform: uppercase !important;
                        letter-spacing: -0.02em !important;
                        margin-bottom: 20pt !important; 
                        text-align: center !important;
                        color: black !important;
                    }

                    /* Premium Metadata Table */
                    .meta-table {
                        width: 100% !important;
                        border-collapse: collapse !important;
                        margin-bottom: 25pt !important;
                        table-layout: fixed !important;
                    }
                    .meta-table td {
                        border: 1pt solid #000 !important;
                        padding: 8pt 12pt !important;
                        vertical-align: top !important;
                    }
                    .meta-label { 
                        font-family: 'Inter', sans-serif !important;
                        font-size: 7pt !important; 
                        font-weight: 800 !important; 
                        text-transform: uppercase !important; 
                        color: #666 !important;
                        display: block !important;
                        margin-bottom: 2pt !important;
                    }
                    .meta-value { 
                        font-family: 'Inter', sans-serif !important;
                        font-size: 10pt !important; 
                        font-weight: 600 !important; 
                        color: #000 !important;
                        display: block !important;
                    }

                    /* Legal Content */
                    .legal-text {
                        font-size: 9.5pt !important; 
                        line-height: 1.5 !important;
                        text-align: justify !important;
                        color: black !important;
                    }
                    .legal-section-title {
                        font-family: 'Inter', sans-serif !important;
                        font-size: 10pt !important;
                        font-weight: 900 !important;
                        text-transform: uppercase !important;
                        padding-bottom: 4pt !important;
                        border-bottom: 1.5pt solid #000 !important;
                        margin-bottom: 12pt !important;
                        margin-top: 20pt !important;
                    }

                    /* Signature Block */
                    .signature-row {
                        display: grid !important;
                        grid-template-cols: 1.5fr 1fr !important;
                        gap: 30pt !important;
                        margin-top: 40pt !important;
                    }
                    .sig-line {
                        border-bottom: 1.5pt solid #000 !important;
                        height: 35pt !important;
                        display: flex !important;
                        align-items: flex-end !important;
                        padding-bottom: 4pt !important;
                        font-size: 14pt !important;
                        color: black !important;
                    }
                    .sig-line-label {
                        font-family: 'Inter', sans-serif !important;
                        font-size: 7pt !important; 
                        font-weight: 800 !important; 
                        text-transform: uppercase !important; 
                        color: #666 !important;
                        display: block !important;
                        margin-top: 5pt !important;
                    }

                    .print\\:hidden { display: none !important; }
                    .print\\:block { display: block !important; }
                    .print\\:grid { display: grid !important; }
                }
            `}} />
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm print:hidden" onClick={onClose} />

            <OceanCard className="printable-modal relative w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border-primary/20 bg-slate-900/95">
                {/* Header */}
                <div className="p-4 md:p-6 border-b border-white/10 flex items-center justify-between bg-white/5 print:hidden">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <Shield className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white uppercase tracking-tight">Liability Release</h2>
                            <p className="text-[10px] text-white/50 uppercase tracking-widest font-black">Legal Waiver & Assumption of Risk</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                        <X className="h-5 w-5 text-white/60" />
                    </button>
                </div>

                {/* Print Contextual Header */}
                <div className="hidden print:block p-8">
                    <h1>Liability Release & Assumption of Risk</h1>

                    <table className="meta-table">
                        <tbody>
                            <tr>
                                <td>
                                    <span className="meta-label">Participant / Diver Name</span>
                                    <span className="meta-value">{userName}</span>
                                </td>
                                <td>
                                    <span className="meta-label">Diving Facility</span>
                                    <span className="meta-value">{centerName}</span>
                                </td>
                                <td>
                                    <span className="meta-label">Date of Execution</span>
                                    <span className="meta-value">{todayDate}</span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* Body - Fully expanded on Print */}
                <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10 print:p-0 print:overflow-visible">
                    <div className="text-white/90 space-y-6 text-sm leading-relaxed font-sans print:text-black print:space-y-8">

                        {/* Non-Agency Section - Hidden on Print as per request */}
                        <div className="space-y-3 print:hidden">
                            <h3 className="text-primary font-black uppercase text-[11px] tracking-widest border-l-2 border-primary pl-3">
                                Non-Agency Disclosure and Acknowledgment Agreement
                            </h3>
                            <p className="text-xs bg-white/5 p-4 rounded-xl border border-white/5 print:bg-transparent print:border-none print:p-0">
                                I understand and agree that <span className="text-primary font-bold print:text-black">{centerName}</span> Members (“Members”), including <span className="text-primary font-bold print:text-black">{centerName}</span> and/or any individual
                                Instructors and Divemasters associated with the program in which I am participating, are licensed to
                                conduct training, but are not agents, employees or franchisees of any parent organization. I further understand that Member business activities are independent, and are neither owned nor operated by
                                any third party, and that while standards are established for diver training programs, <span className="text-primary font-bold print:text-black">{centerName}</span> is responsible for, nor does it have the right
                                to control, the operation of the Members’ business activities and the day-to-day conduct of programs and supervision of divers
                                by the Members or their associated staff. I further understand and agree on behalf of myself, my heirs and my estate that in the event
                                of an injury or death during this activity, neither I nor my estate shall seek to hold <span className="text-primary font-bold print:text-black">{centerName}</span> liable for the actions, inactions or negligence of
                                <span className="text-primary font-bold print:text-black"> {centerName}</span> and/or the instructors and divemasters associated with the activity.
                            </p>
                        </div>

                        {/* Liability Release Section */}
                        <div className="print-body-content">
                            <h3 className="text-primary font-black uppercase text-[11px] tracking-widest border-l-2 border-primary pl-3 print:text-black print:legal-section-title pr-0">
                                Liability Release and Assumption of Risk Agreement
                            </h3>
                            <div className="text-xs space-y-4 bg-white/5 p-4 rounded-xl border border-white/5 print:bg-transparent print:border-none print:p-0 print:space-y-6">
                                <p>
                                    I, <span className="text-primary font-bold border-b border-primary/30 px-2 print:text-black print:border-b-1 print:border-black print:px-1">{typedSignature || userName || '________________'}</span>, hereby affirm I am voluntarily engaging in the recreational activities planned for my trip
                                    to <span className="text-primary font-bold print:text-black">{centerName}</span>, which activities may include, but are not limited to, scuba diving, snorkeling, boating
                                    and water sports. If I engage in scuba diving, I affirm that I am a certified diver or a student diver under the control and
                                    supervision of a certified scuba instructor, and that I am aware that skin and scuba diving have inherent risks which may result in serious injury or death.
                                    I certify that I am fully aware of and expressly assume all risks involved in scuba diving, snorkeling, boating and other activities in which I choose to
                                    participate.
                                </p>
                                <p>
                                    I understand and agree that neither <span className="text-primary font-bold print:text-black">{centerName}</span>, nor its affiliate or subsidiary corporations,
                                    nor any of their respective employees, officers, agents, contractors or assigns (hereinafter referred to as “Released Parties,”) may be held liable or
                                    responsible in any way for any occurrence on this trip which may result in personal injury, property damage or wrongful death or other damages to me,
                                    my family, estate, heirs or assigns that may occur as a result of my participation in this trip or as a result of the negligence of any party, including the
                                    Released Parties, whether passive or active.
                                </p>
                                <p>
                                    I further state that I am of lawful age and legally competent to sign this Liability Release Agreement, or that I have obtained the written consent of my
                                    parent or guardian.
                                </p>
                                <p>
                                    I understand the terms herein are contractual and not a mere recital, and that I have signed this Agreement of my own free act and with the knowledge
                                    that I hereby agree to waive my legal rights. I further agree that if any provision of this agreement is found to be unenforceable or invalid, that provision
                                    shall be severed from this agreement. The remainder of this agreement will then be construed as though the unenforceable provision had never been
                                    contained herein.
                                </p>
                                <p>
                                    I understand and agree that I am not only giving up my right to sue the Released Parties but also any rights my heirs, assigns, or beneficiaries may have
                                    to sue the Released Parties resulting from my death. I further represent I have the authority to do so and that my heirs, assigns, and beneficiaries will be
                                    estopped from claiming otherwise because of my representations to the Released Parties.
                                </p>
                                <p className="font-bold border-2 border-primary/20 p-3 rounded-lg text-white print:text-black print:border-2 print:border-black print:p-6 print:my-6">
                                    I, <span className="text-primary border-b border-primary/30 px-2 print:text-black print:border-b-1.5 print:border-black print:px-1">{typedSignature || userName || '________________'}</span>, BY THIS INSTRUMENT, AGREE TO EXEMPT AND RELEASE ALL THE ABOVE LISTED
                                    ENTITIES AND/OR INDIVIDUALS, WHETHER SPECIFICALLY NAMED OR NOT, FROM ALL LIABILITY AND RESPONSIBILITY FOR PERSONAL INJURY,
                                    PROPERTY DAMAGE OR WRONGFUL DEATH, HOWEVER CAUSED, INCLUDING, BUT NOT LIMITED TO, PRODUCT LIABILITY OR THE NEGLIGENCE OF
                                    THE RELEASED PARTIES, WHETHER PASSIVE OR ACTIVE.
                                </p>
                                <p className="font-bold">
                                    I HAVE FULLY INFORMED MYSELF AND MY HEIRS OF THE CONTENTS OF THIS NON-AGENCY DISCLOSURE AND ACKNOWLEDGEMENT AGREEMENT
                                    AND LIABILITY RELEASE AND ASSUMPTION OF RISK AGREEMENT BY READING BOTH BEFORE SIGNING BELOW ON BEHALF OF MYSELF AND MY
                                    HEIRS.
                                </p>
                            </div>
                        </div>

                        {/* Signature Block - Premium Integrated */}
                        <div className="hidden print:block signature-row">
                            <div>
                                <span className="meta-label">Diver / Participant Signature</span>
                                <div className="sig-line" style={{ height: '60pt' }}>
                                    {signatureImage && (
                                        <img src={signatureImage} alt="Signature" style={{ height: '50pt', marginBottom: '5pt' }} />
                                    )}
                                </div>
                                <p className="text-[6pt] uppercase tracking-[0.2em] text-gray-500 mt-2">Diver Name: {typedSignature || userName}</p>
                            </div>
                            <div>
                                <span className="meta-label">Signing Date</span>
                                <div className="sig-line">
                                    {todayDate}
                                </div>
                            </div>
                        </div>

                        <div className="hidden print:block mt-20 text-[6pt] text-gray-400 text-center uppercase tracking-widest">
                            Official Digital Record &bull; Verification Code: {Math.random().toString(36).substring(7).toUpperCase()}
                        </div>
                    </div>

                    {/* UI Controls - Hidden on Print */}
                    <div className="space-y-6 pt-4 border-t border-white/10 print:hidden">
                        <div className="flex items-start gap-3 p-4 bg-primary/10 border border-primary/20 rounded-xl cursor-pointer" onClick={() => setAgreed(!agreed)}>
                            <div className={`mt-0.5 h-6 w-6 rounded-lg border flex items-center justify-center transition-all ${agreed ? 'bg-primary border-primary shadow-[0_0_10px_rgba(0,166,215,0.5)]' : 'border-white/20 hover:border-white/40'}`}>
                                {agreed && <Check className="h-4 w-4 text-slate-900 stroke-[3]" />}
                            </div>
                            <span className="text-sm text-white font-medium select-none">I HAVE READ AND FULLY AGREE TO ALL TERMS IN THIS DOCUMENT.</span>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-white/40 uppercase tracking-widest pl-1">
                                Physical Signature
                            </label>
                            <OceanSignaturePad
                                onSave={setSignatureImage}
                                placeholder="Draw your signature here"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest pl-1">
                                    Full Name (Printed)
                                </label>
                                <input
                                    type="text"
                                    value={typedSignature}
                                    onChange={(e) => setTypedSignature(e.target.value)}
                                    placeholder={userName || "Full Legal Name"}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-xl text-white placeholder:text-white/10 focus:outline-none focus:ring-2 focus:ring-primary/40"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest pl-1">
                                    Date
                                </label>
                                <div className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-xl text-white/60 font-mono">
                                    {todayDate}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 md:p-6 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white/5 print:hidden">
                    <OceanButton variant="ghost" onClick={onClose} className="w-full sm:w-auto order-2 sm:order-1">
                        Cancel
                    </OceanButton>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 order-1 sm:order-2">
                        <OceanButton variant="outline" className="hidden md:flex" onClick={() => window.print()}>
                            Preview PDF
                        </OceanButton>
                        <OceanButton
                            onClick={handleSign}
                            className="w-full sm:w-auto shadow-[0_0_20px_rgba(0,166,215,0.3)]"
                        >
                            Save
                        </OceanButton>
                    </div>
                </div>
            </OceanCard>
        </div>
    )
}
