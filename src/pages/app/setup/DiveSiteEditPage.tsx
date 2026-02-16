
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { OceanCard, OceanButton, OceanPageHeader } from '../../../components/ocean';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Save, Loader2, RefreshCw } from 'lucide-react';
import { getDiveSite, updateDiveSite, deleteDiveSite } from '../../../lib/api/setup';
import type { DiveSite } from '../../../types/setup';
import { toast } from 'react-hot-toast';

export default function DiveSiteEditPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [site, setSite] = useState<DiveSite | null>(null);

    useEffect(() => {
        if (id) loadSite(id);
    }, [id]);

    const loadSite = async (siteId: string) => {
        try {
            setLoading(true);
            const data = await getDiveSite(siteId);
            setSite(data);
        } catch (error) {
            toast.error('Failed to load dive site');
            navigate('/app/setup/dive-sites');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!site || !id) return;

        const formData = new FormData(e.currentTarget);
        const updates = {
            name: formData.get('name') as string,
            island: formData.get('island') as string || undefined,
            atoll: formData.get('atoll') as string || undefined,
            latitude: formData.get('latitude') ? parseFloat(formData.get('latitude') as string) : undefined,
            longitude: formData.get('longitude') ? parseFloat(formData.get('longitude') as string) : undefined,
            difficulty: formData.get('difficulty') as any,
            max_depth_m: formData.get('max_depth_m') ? parseInt(formData.get('max_depth_m') as string) : undefined,
            current_level: formData.get('current_level') as any || undefined,
            notes: formData.get('notes') as string || undefined,
            active: formData.get('active') === 'on'
        };

        try {
            setSaving(true);
            await updateDiveSite(id, updates);
            toast.success('Dive site updated successfully');
            navigate('/app/setup/dive-sites');
        } catch (error: any) {
            toast.error(error.message || 'Failed to update dive site');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-primary size-8" /></div>;
    if (!site) return null;

    return (
        <div className="space-y-6 max-w-3xl mx-auto">
            <OceanPageHeader
                title="Edit Dive Site"
                description={`Updating details for ${site.name}`}
                backTo="/app/setup/dive-sites"
            />

            <OceanCard className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-white border-b border-white/5 pb-2">Basic Information</h3>

                        <Input
                            label="Site Name"
                            name="name"
                            required
                            defaultValue={site.name}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Island"
                                name="island"
                                defaultValue={site.island || ''}
                            />
                            <Input
                                label="Atoll"
                                name="atoll"
                                defaultValue={site.atoll || ''}
                            />
                        </div>
                    </div>

                    {/* Coordinates */}
                    <div className="space-y-4 pt-2">
                        <h3 className="text-lg font-semibold text-white border-b border-white/5 pb-2">Location Coordinates</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Latitude"
                                name="latitude"
                                type="number"
                                step="0.000001"
                                defaultValue={site.latitude || ''}
                            />
                            <Input
                                label="Longitude"
                                name="longitude"
                                type="number"
                                step="0.000001"
                                defaultValue={site.longitude || ''}
                            />
                        </div>
                    </div>

                    {/* Dive Details */}
                    <div className="space-y-4 pt-2">
                        <h3 className="text-lg font-semibold text-white border-b border-white/5 pb-2">Dive Details</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Select
                                label="Difficulty"
                                name="difficulty"
                                defaultValue={site.difficulty || 'beginner'}
                            >
                                <option value="beginner">Beginner</option>
                                <option value="intermediate">Intermediate</option>
                                <option value="advanced">Advanced</option>
                            </Select>

                            <Input
                                label="Max Depth (m)"
                                name="max_depth_m"
                                type="number"
                                min="1"
                                defaultValue={site.max_depth_m || ''}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Select
                                label="Current Level"
                                name="current_level"
                                defaultValue={site.current_level || ''}
                            >
                                <option value="">Not specified</option>
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </Select>

                            <div className="flex items-center h-full pt-6">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        name="active"
                                        id="active"
                                        defaultChecked={site.active}
                                        className="rounded border-white/10 bg-white/5 text-primary focus:ring-primary/40 size-4"
                                    />
                                    <label htmlFor="active" className="text-sm text-white select-none cursor-pointer">Active Site</label>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Notes */}
                    <div className="space-y-2 pt-2">
                        <label className="text-xs md:text-sm font-medium tracking-wide text-white/70 ml-1 block">
                            Notes / Description
                        </label>
                        <textarea
                            name="notes"
                            rows={4}
                            defaultValue={site.notes || ''}
                            placeholder="Enter description, landmarks, or special notes..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white/90 transition-all focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 focus:bg-white/8 backdrop-blur-xl resize-none"
                        />
                    </div>

                    <div className="pt-4 flex gap-3">
                        <OceanButton
                            type="button"
                            variant="secondary"
                            onClick={() => navigate('/app/setup/dive-sites')}
                            className="flex-1 md:flex-none"
                        >
                            Cancel
                        </OceanButton>
                        <OceanButton type="submit" disabled={saving} className="flex-1 md:flex-none md:w-40">
                            {saving ? <Loader2 className="animate-spin size-4 mr-2" /> : <RefreshCw className="size-4 mr-2" />}
                            Update Site
                        </OceanButton>
                    </div>
                </form>
            </OceanCard>
        </div>
    );
}
