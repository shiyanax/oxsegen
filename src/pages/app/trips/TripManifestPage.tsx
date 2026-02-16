
import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { OceanButton } from '../../../components/ocean';
import { tripsApi } from '../../../lib/api/trips';
import { supabase } from '../../../lib/supabase/client';
import { toastError } from '../../../components/ui/Toast';
import DiveRosterPrintLayout from '../../../components/trips/DiveRosterPrintLayout';
import PerDiveRosterPrint from '../../../components/trips/PerDiveRosterPrint';

export default function TripManifestPage() {
    const { id } = useParams<{ id: string }>();
    const [searchParams] = useSearchParams();
    const manifestId = searchParams.get('manifestId');
    const navigate = useNavigate();

    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, [id, manifestId]);

    const loadData = async () => {
        try {
            setLoading(true);

            let tripData: any = null;
            let centerData: any = null;

            if (manifestId) {
                // Load snapshot
                const { data: manifest, error } = await supabase
                    .from('trip_manifests')
                    .select('*')
                    .eq('id', manifestId)
                    .single();

                if (error) throw error;
                if (manifest) {
                    tripData = {
                        ...manifest.snapshot,
                        manifest_version: manifest.manifest_version,
                        generated_at: manifest.created_at
                    };
                }
            } else if (id) {
                // Load live trip
                tripData = await tripsApi.get(id);
            }

            if (tripData?.dive_center_id) {
                const { data: center } = await supabase
                    .from('dive_centers')
                    .select('*')
                    .eq('id', tripData.dive_center_id)
                    .single();
                centerData = center;
            } else {
                // Fallback if no dive_center_id in trip (shouldn't happen)
                // Try to fetch user's center?
                const { data: center } = await supabase.from('dive_centers').select('*').single();
                centerData = center;
            }

            if (tripData) {
                // Enrich trip data with center info for the print layout
                setData({
                    ...tripData,
                    center_name: centerData?.name,
                    center_phone: centerData?.phone,
                    center_email: centerData?.email
                });
            }

        } catch (error) {
            console.error(error);
            toastError("Failed to load manifest data");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-10 text-center text-gray-500">Loading manifest...</div>;
    if (!data) return <div className="p-10 text-center text-red-500">Manifest not found</div>;

    return (
        <div className="space-y-6 print:bg-white text-white print:text-black">
            {/* Oceanic Header - Hidden on Print */}
            <div className="sticky top-0 z-50 flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#020817]/80 backdrop-blur-xl print:hidden">
                <div className="flex items-center gap-4">
                    <OceanButton variant="ghost" onClick={() => navigate(-1)} className="hover:bg-white/10 -ml-2">
                        <ArrowLeft className="size-5 text-white/70" />
                    </OceanButton>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">Trip Manifest</h1>
                        <div className="flex items-center gap-2 text-sm text-white/50">
                            <span>{data.title}</span>
                            <span>•</span>
                            <span className={manifestId ? "text-primary" : "text-green-400"}>
                                {manifestId ? `Snapshot v${data.manifest_version}` : 'Live Preview'}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="flex gap-3">
                    <OceanButton onClick={() => window.print()}>
                        <Printer className="mr-2 size-4" /> Print Manifest
                    </OceanButton>
                </div>
            </div>

            {/* Print Layout Container */}
            <div className="p-8 print:p-0">
                <div className="print:hidden text-center text-sm text-white/40 mb-6 uppercase tracking-widest font-medium">
                    A4 Landscape Preview
                </div>

                {data.trip_dive_sites && data.trip_dive_sites.length > 0 ? (
                    data.trip_dive_sites.sort((a: any, b: any) => a.order_no - b.order_no).map((site: any, index: number) => (
                        <div key={site.id} className="shadow-2xl print:shadow-none mx-auto max-w-[297mm] mb-8 print:mb-0">
                            <PerDiveRosterPrint
                                trip={data}
                                diveSite={site}
                                diveNumber={index + 1}
                                roster={data.roster_customers || []}
                                staff={data.roster_staff || []}
                                centerInfo={{
                                    display_name: data.center_name,
                                    phone: data.center_phone,
                                    email: data.center_email
                                }}
                                isFirstPage={index === 0}
                            />
                        </div>
                    ))
                ) : (
                    // Fallback
                    <div className="shadow-2xl print:shadow-none mx-auto max-w-[297mm]">
                        <PerDiveRosterPrint
                            trip={data}
                            diveSite={null}
                            diveNumber={1}
                            roster={data.roster_customers || []}
                            staff={data.roster_staff || []}
                            centerInfo={{
                                display_name: data.center_name,
                                phone: data.center_phone,
                                email: data.center_email
                            }}
                            isFirstPage={true}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}

