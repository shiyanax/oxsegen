
import { format } from 'date-fns';

interface PerDiveRosterPrintProps {
    trip: any;
    diveSite: any;
    diveNumber: number;
    roster: any[];
    staff: any[];
    centerInfo: any;
    isFirstPage: boolean;
}

export default function PerDiveRosterPrint({
    trip,
    diveSite,
    diveNumber,
    roster,
    staff,
    centerInfo,
    isFirstPage
}: PerDiveRosterPrintProps) {
    // Sort roster: Group -> Name
    const sortedRoster = [...(roster || [])].sort((a, b) => {
        if (a.buddy_group && b.buddy_group) return a.buddy_group - b.buddy_group;
        if (a.buddy_group) return -1;
        if (b.buddy_group) return 1;
        return (a.customer?.full_name || '').localeCompare(b.customer?.full_name || '');
    });

    const captain = trip.roster_staff?.find((s: any) => s.role === 'captain')?.staff_user?.full_name || trip.boat?.captain_name || '______________';
    const teamLeader = staff.find((s: any) => s.role === 'instructor')?.staff_user?.full_name || staff.find((s: any) => s.role === 'divemaster')?.staff_user?.full_name || '______________';

    // Emergency Numbers (Placeholder or from settings)
    const emergencyNumbers = {
        coastGuard: '191 (MNDF)',
        hospital: 'IGMH: 3335335',
        police: '119',
        deco: 'ADK: 3313553',
        fire: '118'
    };

    return (
        <div className={`bg-white text-black p-4 md:p-8 max-w-[297mm] mx-auto min-h-[210mm] text-xs font-sans print:p-4 print:max-w-none ${!isFirstPage ? 'break-before-page print:break-before-page' : ''}`}>

            {/* Style for print breaks */}
            <style>
                {`
                    @media print {
                        .break-before-page { break-before: page; page-break-before: always; }
                    }
                    .roster-table th, .roster-table td { border: 1px solid #000; padding: 4px; }
                    .roster-table th { background: #f0f0f0; font-weight: bold; text-align: center; }
                `}
            </style>

            {/* SECTION A - HEADER */}
            <div className="border-b-2 border-black pb-2 mb-4 flex justify-between items-start">
                <div className="w-1/3 space-y-1">
                    <div className="font-bold text-lg uppercase">{centerInfo?.display_name || 'OXSEGEN DIVE CENTER'}</div>
                    <div className="text-[10px]">Hotline: <span className="font-bold text-red-600">{centerInfo?.phone || '______________'}</span></div>
                    <div className="text-[10px]">Coast Guard Channel: <span className="font-bold">VHF 16</span></div>
                </div>

                <div className="w-1/3 text-center space-y-1">
                    <h1 className="text-2xl font-bold uppercase tracking-wider">DIVE {diveNumber} ROSTER</h1>
                    <div className="font-bold">{trip.title}</div>
                    <div>{trip.starts_at ? format(new Date(trip.starts_at), 'dd MMM yyyy') : 'Date: _____________'}</div>
                </div>

                <div className="w-1/3 text-right space-y-1">
                    <div className="text-[10px]">
                        <span className="font-bold">Boat:</span> {trip.boat?.name || '________________'}
                    </div>
                    <div className="text-[10px]">
                        <span className="font-bold">Captain:</span> {captain}
                    </div>
                    <div className="text-[10px]">
                        <span className="font-bold">Team Leader:</span> {teamLeader}
                    </div>
                </div>
            </div>

            {/* SECTION B - SITE PANEL */}
            <div className="border border-black p-2 mb-4 bg-gray-50 print:bg-transparent">
                <div className="flex justify-between items-center mb-2">
                    <div className="font-bold text-lg flex items-center gap-2">
                        <span className="bg-black text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">{diveNumber}</span>
                        {diveSite?.dive_site?.name || 'Unnamed Site'}
                    </div>
                    <div className="text-[10px]">Coordinates: {diveSite?.dive_site?.lat || '___'}, {diveSite?.dive_site?.lng || '___'}</div>
                </div>

                <div className="grid grid-cols-4 gap-4 text-[10px]">
                    <div>
                        <span className="font-bold">Max Planned Depth:</span>
                        <div className="border-b border-black h-4 mt-1"></div>
                    </div>
                    <div>
                        <span className="font-bold">Conditions / Current:</span>
                        <div className="border-b border-black h-4 mt-1"></div>
                    </div>
                    <div>
                        <span className="font-bold">Visibility:</span>
                        <div className="border-b border-black h-4 mt-1"></div>
                    </div>
                    <div>
                        <span className="font-bold">Water Temp:</span>
                        <div className="border-b border-black h-4 mt-1"></div>
                    </div>
                </div>
            </div>

            {/* SECTION C - ROSTER TABLE */}
            <div className="mb-4">
                <table className="w-full text-xs roster-table border-collapse">
                    <thead>
                        <tr>
                            <th className="w-8">Grp</th>
                            <th className="w-40">Diver Name</th>
                            <th className="w-12">Cert</th>
                            <th className="w-24">Emergency</th>

                            <th className="w-16 bg-gray-100">Time In</th>
                            <th className="w-16">Time Out</th>
                            <th className="w-12">Bar In</th>
                            <th className="w-12">Bar Out</th>
                            <th className="w-12">Depth</th>
                            <th className="w-12">Bott. Time</th>

                            <th className="w-16">Gas / EAN</th>
                            <th className="w-24">Notes</th>
                            <th className="w-20">Signature</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedRoster.map((r: any, idx) => {
                            const flags = r.customer?.customer_flags?.[0] || {};
                            const reg = r.booking?.registrations?.[0] || {};
                            const certLevel = (reg.certification_level || '____').substring(0, 4).toUpperCase();

                            return (
                                <tr key={r.id} className={idx % 2 === 0 ? '' : 'bg-gray-50 print:bg-transparent'}>
                                    <td className="text-center font-bold text-gray-400">
                                        {r.buddy_group || ''}
                                    </td>
                                    <td className="font-bold relative py-3">
                                        {r.customer?.full_name || 'Guest'}
                                        <div className="absolute top-0 right-0 p-0.5 flex gap-0.5">
                                            {flags.medical_pending && <span className="text-red-600 font-bold text-[10px]" title="Medical Pending">⚠</span>}
                                            {flags.cert_missing && <span className="text-orange-600 font-bold text-[10px]" title="Cert Missing">❗</span>}
                                            {flags.needs_refresher && <span className="text-blue-600 font-bold text-[10px]" title="Refresher Needed">⟳</span>}
                                        </div>
                                    </td>
                                    <td className="text-center">{certLevel}</td>
                                    <td className="text-[9px] leading-tight">
                                        <div className="truncate w-24">{r.customer?.emergency_contact_name || '-'}</div>
                                        <div className="truncate w-24">{r.customer?.emergency_contact_phone}</div>
                                    </td>

                                    {/* Dive Logging Columns */}
                                    <td className="bg-gray-50 print:bg-transparent"></td> {/* Time In */}
                                    <td></td> {/* Time Out */}
                                    <td></td> {/* Bar In */}
                                    <td></td> {/* Bar Out */}
                                    <td></td> {/* Depth */}
                                    <td></td> {/* Bottom Time */}

                                    <td></td> {/* Gas */}
                                    <td className="text-[9px] text-gray-500">{r.special_notes}</td> {/* Notes */}
                                    <td></td> {/* Signature */}
                                </tr>
                            );
                        })}
                        {/* Fill empty rows to maintain layout if short roster */}
                        {Array.from({ length: Math.max(0, 15 - sortedRoster.length) }).map((_, i) => (
                            <tr key={`empty-${i}`} className="h-8">
                                <td></td> <td></td> <td></td> <td></td>
                                <td className="bg-gray-50 print:bg-transparent"></td> <td></td> <td></td> <td></td> <td></td> <td></td>
                                <td></td> <td></td> <td></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* SECTION D - STAFF & EMERGENCY */}
            <div className="grid grid-cols-[1fr_200px] gap-4 mt-auto">
                {/* Notes & Staff */}
                <div className="space-y-4">
                    <div className="text-[10px] space-y-1">
                        <div className="flex gap-2 border-b border-black border-dashed pb-1">
                            <span className="font-bold">Additional Support:</span>
                            {staff.filter((s: any) => !['captain', 'instructor', 'divemaster'].includes(s.role)).map((s: any) => s.staff_user?.full_name).join(', ')}
                        </div>
                        <div className="flex gap-2">
                            <span className="font-bold">Next Dive Briefing:</span>
                            <span className="border-b border-black w-20 inline-block"></span>
                        </div>
                    </div>

                    <div className="border border-black p-2 h-20">
                        <div className="text-[10px] font-bold uppercase text-gray-400">Captain / Dive Logs Notes</div>
                    </div>
                </div>

                {/* Emergency Block */}
                <div className="border-2 border-red-600 p-2 text-[10px]">
                    <div className="font-bold text-center bg-red-600 text-white mb-1">EMERGENCY</div>
                    <div className="grid grid-cols-[1fr_auto] gap-x-2 leading-relaxed">
                        <div>Coast Guard:</div> <div className="font-bold">{emergencyNumbers.coastGuard}</div>
                        <div>Hospital:</div> <div className="font-bold">{emergencyNumbers.hospital}</div>
                        <div>Police:</div> <div className="font-bold">{emergencyNumbers.police}</div>
                        <div>Deco:</div> <div className="font-bold">{emergencyNumbers.deco}</div>
                        <div>Fire:</div> <div className="font-bold">{emergencyNumbers.fire}</div>
                    </div>
                </div>
            </div>

            {/* SECTION E - FOOTER */}
            <div className="text-[8px] text-gray-400 text-center mt-2 flex justify-between uppercase">
                <div>Trip: {trip.id}</div>
                <div>Generated: {format(new Date(), 'yyyy-MM-dd HH:mm')}</div>
                <div>Page {diveNumber}</div>
            </div>
        </div>
    );
}
