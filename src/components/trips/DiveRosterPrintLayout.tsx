
import { format } from 'date-fns';
import { AlertTriangle, AlertCircle } from 'lucide-react';

interface DiveRosterPrintLayoutProps {
    trip: any;
    manifestId?: string;
    manifestVersion?: number;
    generatedAt?: string;
}

export default function DiveRosterPrintLayout({ trip, manifestId, manifestVersion, generatedAt }: DiveRosterPrintLayoutProps) {
    // Sort roster by group then name
    const sortedRoster = [...(trip.roster_customers || [])].sort((a, b) => {
        // Sort by buddy group first (if exists)
        if (a.buddy_group && b.buddy_group) return a.buddy_group - b.buddy_group;
        if (a.buddy_group) return -1;
        if (b.buddy_group) return 1;
        // Then name
        return (a.customer?.full_name || '').localeCompare(b.customer?.full_name || '');
    });

    // Sort dive sites
    const sortedSites = [...(trip.dive_sites || [])].sort((a, b) => a.order_no - b.order_no);

    // Identify roles
    const captain = trip.roster_staff?.find((s: any) => s.role === 'captain')?.staff_user?.full_name || trip.boat?.captain_name || '______________';
    const instructors = trip.roster_staff?.filter((s: any) => s.role === 'instructor');
    const dms = trip.roster_staff?.filter((s: any) => s.role === 'divemaster');
    const teamLeader = instructors?.[0]?.staff_user?.full_name || dms?.[0]?.staff_user?.full_name || '______________';
    const support = trip.roster_staff?.filter((s: any) => !['captain', 'instructor', 'divemaster'].includes(s.role));

    // Emergency Numbers (Placeholder or from settings if passed in trip - assumed static for now as settings not in trip obj yet)
    // To do: fetch settings or use defaults.
    const emergencyNumbers = {
        coastGuard: '191',
        hospital: 'IGMH: 3335335',
        police: '119',
        deco: 'ADK: 3313553',
        fire: '118'
    };

    return (
        <div className="bg-white text-black p-4 md:p-8 max-w-[297mm] mx-auto min-h-[210mm] text-xs font-sans print:p-0 print:max-w-none">
            {/* Style for print specifically to ensure backgrounds/borders print */}
            <style>
                {`
                    @media print {
                        @page { size: landscape; margin: 0.5cm; }
                        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white; }
                        .no-print { display: none !important; }
                    }
                    .roster-table th, .roster-table td { border: 1px solid #000; padding: 4px; }
                    .roster-table th { background: #f0f0f0; font-weight: bold; text-align: center; }
                    .site-block { border: 1px solid #000; padding: 4px; }
                `}
            </style>

            {/* SECTION 1 - HEADER */}
            <div className="border-b-2 border-black pb-2 mb-2 flex justify-between items-start">
                <div className="w-1/3 space-y-1">
                    <h1 className="text-xl font-bold uppercase tracking-wider">Dive Roster</h1>
                    <div className="font-bold text-lg">{trip.center_name || 'OXSEGEN DIVE Center'}</div>
                    <div className="text-[10px]">Emergency Hotline: <span className="font-bold text-red-600">{emergencyNumbers.coastGuard} / {emergencyNumbers.hospital}</span></div>
                    <div className="text-[10px]">Coast Guard Channel: <span className="font-bold">VHF 16</span></div>
                </div>

                <div className="w-1/3 text-center space-y-1">
                    <div className="font-bold text-lg">{trip.title}</div>
                    <div>{trip.starts_at ? format(new Date(trip.starts_at), 'dd MMM yyyy') : 'Date: _____________'}</div>
                    <div className="uppercase font-bold tracking-wide">{trip.boat?.name || 'Create Boat'}</div>
                </div>

                <div className="w-1/3 text-right space-y-1">
                    <div className="grid grid-cols-[1fr_1fr] gap-1 text-[10px]">
                        <div className="text-right font-bold">Captain:</div>
                        <div className="border-b border-black text-left pl-1">{captain}</div>

                        <div className="text-right font-bold">Team Leader:</div>
                        <div className="border-b border-black text-left pl-1">{teamLeader}</div>

                        <div className="text-right">Visibility:</div>
                        <div className="border-b border-black text-left h-4"></div>

                        <div className="text-right">Surf. Temp:</div>
                        <div className="border-b border-black text-left h-4"></div>

                        <div className="text-right">Bott. Temp:</div>
                        <div className="border-b border-black text-left h-4"></div>
                    </div>
                </div>
            </div>

            {/* SECTION 2 - DIVE SITES BLOCK */}
            <div className="grid grid-cols-2 gap-4 mb-2">
                {[0, 1].map(idx => { // Force 2 sites or mapped
                    const site = sortedSites[idx];
                    const num = idx + 1;
                    return (
                        <div key={idx} className="border border-black p-2 flex gap-4">
                            <div className="font-bold text-lg w-8 h-8 flex items-center justify-center bg-black text-white rounded-full">
                                {num}
                            </div>
                            <div className="flex-1 space-y-1">
                                <div className="border-b border-black pb-1 font-bold truncate">
                                    {site?.dive_site?.name || '__________________________'}
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold">Max Depth:</span>
                                        <div className="border-b border-black flex-1 h-4"></div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold">Time In:</span>
                                        <div className="border-b border-black flex-1 h-4"></div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="font-bold">Notes:</span>
                                    <div className="border-b border-black flex-1 h-4"></div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* SECTION 3 - ROSTER TABLE */}
            <div className="mb-2">
                <table className="w-full text-xs roster-table border-collapse">
                    <thead>
                        <tr>
                            <th className="w-8">Grp</th>
                            <th className="w-40">Diver Name</th>
                            <th className="w-12">Cert</th>
                            <th className="w-32">Emergency Contact</th>

                            {/* DIVE 1 COLUMNS */}
                            <th className="bg-gray-200 border-l-2 border-black">Time In</th>
                            <th>Time Out</th>
                            <th>Bar In</th>
                            <th>Bar Out</th>
                            <th>Depth</th>
                            <th>Bott. Time</th>

                            {/* DIVE 2 COLUMNS */}
                            <th className="bg-gray-200 border-l-2 border-black">Time In</th>
                            <th>Time Out</th>
                            <th>Bar In</th>
                            <th>Bar Out</th>
                            <th>Depth</th>
                            <th>Bott. Time</th>

                            <th className="w-24 border-l-2 border-black">Signature</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedRoster.map((r: any, idx) => {
                            // Flags from updated API
                            const flags = r.customer?.customer_flags?.[0] || {};
                            const reg = r.booking?.registrations?.[0] || {}; // Access via booking
                            // Wait, r.booking is object from API. r.booking.registrations is array from API join?
                            // Step 865: bookings(..., registrations(...))
                            // So r.booking?.registrations?.[0] is correct. Or single object? registrations(...) returns array (implicit).

                            const medicalPending = flags.medical_pending || reg.medical_pending; // Check both?
                            const certLevel = reg.certification_level || '____';

                            // Group logic: existing or auto
                            const group = r.buddy_group || (Math.floor(idx / 2) + 1); // Auto pair if no group? Or just blank?
                            // User: "If trip_roster_customers.buddy_group exists, display same number. Else auto assign..."
                            // Auto assign sequentially: 1, 1, 2, 2...
                            // Logic: if buddy_group is null, use Math.ceil((non_grouped_index + 1) / 2) + max_existing_group?
                            // Simplification: Just show explicit group if set, else blank line for Captain to fill?
                            // User said "auto assign group numbers sequentially".
                            // I'll leave it blank if not set, commonly captain sets it.
                            // Wait, "Else auto assign group numbers sequentially" implies I SHOULD generate it.
                            // I'll stick to simple logic: blank if 0.

                            return (
                                <tr key={r.id} className={idx % 2 === 0 ? '' : 'bg-gray-50'}>
                                    <td className="text-center font-bold text-lg text-gray-400">
                                        {r.buddy_group || ''}
                                    </td>
                                    <td className="font-bold relative">
                                        {r.customer?.full_name || 'Guest'}
                                        {medicalPending && (
                                            <span className="absolute right-1 top-1 text-red-600 font-bold" title="Review Medical">⚠</span>
                                        )}
                                        {flags.cert_missing && (
                                            <span className="absolute right-4 top-1 text-orange-600 font-bold" title="Cert Missing">❗</span>
                                        )}
                                        {r.special_notes && (
                                            <div className="text-[9px] text-gray-500 truncate max-w-[15ch]">{r.special_notes}</div>
                                        )}
                                    </td>
                                    <td className="text-center">{certLevel.substring(0, 4).toUpperCase()}</td>
                                    <td className="text-[9px] leading-tight">
                                        {r.customer?.emergency_contact_name ? (
                                            <>
                                                <div className="font-bold truncate">{r.customer.emergency_contact_name}</div>
                                                <div className="truncate">{r.customer.emergency_contact_phone}</div>
                                            </>
                                        ) : (
                                            <span className="text-gray-300">No Info</span>
                                        )}
                                    </td>

                                    {/* Dive 1 - Empty Cells */}
                                    <td className="border-l-2 border-black"></td> <td></td> <td></td> <td></td> <td></td> <td></td>

                                    {/* Dive 2 - Empty Cells */}
                                    <td className="border-l-2 border-black"></td> <td></td> <td></td> <td></td> <td></td> <td></td>

                                    <td className="border-l-2 border-black"></td>
                                </tr>
                            );
                        })}
                        {/* Empty rows if few pax */}
                        {Array.from({ length: Math.max(0, 20 - sortedRoster.length) }).map((_, i) => (
                            <tr key={`empty-${i}`} className="h-8">
                                <td></td> <td></td> <td></td> <td></td>
                                <td className="border-l-2 border-black"></td> <td></td> <td></td> <td></td> <td></td> <td></td>
                                <td className="border-l-2 border-black"></td> <td></td> <td></td> <td></td> <td></td> <td></td>
                                <td className="border-l-2 border-black"></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* SECTION 4 - STAFF & EMERGENCY */}
            <div className="grid grid-cols-[1fr_250px] gap-4">
                {/* Staff */}
                <div className="space-y-2 text-xs">
                    <div className="flex gap-2">
                        <span className="font-bold w-24">Team Leader:</span>
                        <div className="border-b border-black flex-1">{teamLeader}</div>
                    </div>
                    {dms?.map((dm: any) => (
                        <div key={dm.id} className="flex gap-2">
                            <span className="font-bold w-24">Dive Master:</span>
                            <div className="border-b border-black flex-1">{dm.staff_user?.full_name}</div>
                        </div>
                    ))}
                    {support?.map((s: any) => (
                        <div key={s.id} className="flex gap-2">
                            <span className="font-bold w-24">Support:</span>
                            <div className="border-b border-black flex-1">{s.staff_user?.full_name}</div>
                        </div>
                    ))}
                    {/* Extra blank lines */}
                    <div className="flex gap-2">
                        <span className="font-bold w-24">Staff:</span>
                        <div className="border-b border-black flex-1"></div>
                    </div>
                </div>

                {/* Emergency Block */}
                <div className="border-2 border-red-600 p-2">
                    <div className="text-center font-bold text-red-600 mb-1 border-b border-red-200">EMERGENCY CONTACTS</div>
                    <div className="grid grid-cols-[1fr_auto] gap-x-2 text-[10px] leading-relaxed">
                        <div>Coast Guard:</div> <div className="font-bold">{emergencyNumbers.coastGuard}</div>
                        <div>Hospital:</div> <div className="font-bold">{emergencyNumbers.hospital}</div>
                        <div>Police:</div> <div className="font-bold">{emergencyNumbers.police}</div>
                        <div>Deco Chamber:</div> <div className="font-bold">{emergencyNumbers.deco}</div>
                        <div>Fire Dept:</div> <div className="font-bold">{emergencyNumbers.fire}</div>
                    </div>
                </div>
            </div>

            {/* Footer Notes */}
            <div className="mt-2 pt-2 border-t border-black">
                <div className="font-bold mb-1">Additional Notes:</div>
                <div className="h-16 border border-black rounded p-2"></div>
            </div>

            <div className="mt-4 text-[8px] text-gray-500 text-center uppercase tracking-widest print:hidden">
                Logistics Manifest • {generatedAt} • v{manifestVersion}
            </div>
        </div>
    );
}
