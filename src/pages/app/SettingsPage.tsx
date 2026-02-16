import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { OceanCard, OceanButton, OceanPageHeader } from '../../components/ocean'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Loader2, Building2, DollarSign, Calendar, Settings as SettingsIcon, Upload } from 'lucide-react'
import {
    getSettingsBundle,
    upsertDiveCenterProfile,
    upsertDiveCenterSettings,
    upsertBookingRules,
    upsertOperationDefaults,
    uploadLogo,
    updateOnboardingState
} from '../../lib/api/setup'
import type { SettingsBundle } from '../../types/setup'
import { toast } from 'react-hot-toast'

export function SettingsPage() {
    const [searchParams, setSearchParams] = useSearchParams()
    const activeTab = searchParams.get('tab') || 'profile'

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [bundle, setBundle] = useState<SettingsBundle | null>(null)
    const [logoFile, setLogoFile] = useState<File | null>(null)

    useEffect(() => {
        loadSettings()
    }, [])

    const loadSettings = async () => {
        try {
            setLoading(true)
            const data = await getSettingsBundle()
            setBundle(data)
        } catch (error: any) {
            toast.error(error.message || 'Failed to load settings')
        } finally {
            setLoading(false)
        }
    }

    const handleSaveProfile = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!bundle) return

        try {
            setSaving(true)
            const formData = new FormData(e.currentTarget)

            let logoPath = bundle.profile.logo_path

            if (logoFile) {
                logoPath = await uploadLogo(logoFile)
            }

            await upsertDiveCenterProfile({
                legal_name: formData.get('legal_name') as string,
                display_name: formData.get('display_name') as string,
                email: formData.get('email') as string,
                phone: formData.get('phone') as string,
                website: formData.get('website') as string,
                address: formData.get('address') as string,
                island: formData.get('island') as string,
                atoll: formData.get('atoll') as string,
                country: formData.get('country') as string,
                logo_path: logoPath
            })

            await updateOnboardingState({ business_info_done: true })
            toast.success('Profile saved successfully')
            loadSettings()
        } catch (error: any) {
            toast.error(error.message || 'Failed to save profile')
        } finally {
            setSaving(false)
        }
    }

    const handleSaveSettings = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!bundle) return

        try {
            setSaving(true)
            const formData = new FormData(e.currentTarget)

            await upsertDiveCenterSettings({
                currency_code: formData.get('currency_code') as string,
                tax_mode: formData.get('tax_mode') as any,
                tax_percent: parseFloat(formData.get('tax_percent') as string),
                units_depth: formData.get('units_depth') as any,
                units_pressure: formData.get('units_pressure') as any,
                units_temperature: formData.get('units_temperature') as any,
                timezone: formData.get('timezone') as string,
                locale: formData.get('locale') as string
            })

            await updateOnboardingState({ settings_done: true })
            toast.success('Settings saved successfully')
            loadSettings()
        } catch (error: any) {
            toast.error(error.message || 'Failed to save settings')
        } finally {
            setSaving(false)
        }
    }

    const handleSaveBookingRules = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!bundle) return

        try {
            setSaving(true)
            const formData = new FormData(e.currentTarget)

            await upsertBookingRules({
                cutoff_hours: parseInt(formData.get('cutoff_hours') as string),
                deposit_mode: formData.get('deposit_mode') as any,
                deposit_value: parseFloat(formData.get('deposit_value') as string),
                cancellation_policy: formData.get('cancellation_policy') as string,
                no_show_fee_mode: formData.get('no_show_fee_mode') as any,
                no_show_fee_value: parseFloat(formData.get('no_show_fee_value') as string)
            })

            await updateOnboardingState({ booking_rules_done: true })
            toast.success('Booking rules saved successfully')
            loadSettings()
        } catch (error: any) {
            toast.error(error.message || 'Failed to save booking rules')
        } finally {
            setSaving(false)
        }
    }

    const handleSaveDefaults = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!bundle) return

        try {
            setSaving(true)
            const formData = new FormData(e.currentTarget)

            await upsertOperationDefaults({
                default_boat_capacity: parseInt(formData.get('default_boat_capacity') as string),
                guide_to_diver_ratio: parseInt(formData.get('guide_to_diver_ratio') as string),
                instructor_to_student_ratio: parseInt(formData.get('instructor_to_student_ratio') as string),
                max_depth_limit_m: parseInt(formData.get('max_depth_limit_m') as string)
            })

            await updateOnboardingState({ defaults_done: true })
            toast.success('Defaults saved successfully')
            loadSettings()
        } catch (error: any) {
            toast.error(error.message || 'Failed to save defaults')
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    const tabs = [
        { id: 'profile', label: 'Business Profile', icon: Building2 },
        { id: 'units', label: 'Currency & Units', icon: DollarSign },
        { id: 'booking', label: 'Booking Rules', icon: Calendar },
        { id: 'defaults', label: 'Defaults & Ratios', icon: SettingsIcon }
    ]

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <OceanPageHeader
                title="Settings"
                description="Configure your dive center"
            />

            {/* Tabs */}
            <div className="flex overflow-x-auto gap-2 pb-2 no-scrollbar">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setSearchParams({ tab: tab.id })}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm whitespace-nowrap transition-all ${activeTab === tab.id
                            ? 'bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(0,166,215,0.1)]'
                            : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/8 border border-white/10'
                            }`}
                    >
                        <tab.icon className="h-4 w-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'profile' && bundle && (
                <OceanCard className="p-6">
                    <form onSubmit={handleSaveProfile} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Legal Name"
                                name="legal_name"
                                defaultValue={bundle.profile.legal_name || ''}
                            />
                            <Input
                                label="Display Name"
                                name="display_name"
                                defaultValue={bundle.profile.display_name || ''}
                            />
                            <Input
                                label="Email"
                                name="email"
                                type="email"
                                defaultValue={bundle.profile.email || ''}
                            />
                            <Input
                                label="Phone"
                                name="phone"
                                defaultValue={bundle.profile.phone || ''}
                            />
                            <Input
                                label="Website"
                                name="website"
                                defaultValue={bundle.profile.website || ''}
                            />
                            <Input
                                label="Island"
                                name="island"
                                defaultValue={bundle.profile.island || ''}
                            />
                            <Input
                                label="Atoll"
                                name="atoll"
                                defaultValue={bundle.profile.atoll || ''}
                            />
                            <Input
                                label="Country"
                                name="country"
                                defaultValue={bundle.profile.country || 'Maldives'}
                            />
                        </div>

                        <div className="md:col-span-2">
                            <Input
                                label="Address"
                                name="address"
                                defaultValue={bundle.profile.address || ''}
                            />
                        </div>

                        <div>
                            <label className="text-xs md:text-sm font-medium tracking-wide text-foreground/70 ml-1 mb-2 block">
                                Logo
                            </label>
                            <div className="flex items-center gap-4">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                                    className="hidden"
                                    id="logo-upload"
                                />
                                <label
                                    htmlFor="logo-upload"
                                    className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white hover:bg-white/8 cursor-pointer transition-all"
                                >
                                    <Upload className="h-4 w-4" />
                                    Choose File
                                </label>
                                {logoFile && (
                                    <span className="text-sm text-white/60">{logoFile.name}</span>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <OceanButton type="submit" isLoading={saving}>
                                Save Profile
                            </OceanButton>
                        </div>
                    </form>
                </OceanCard>
            )}

            {activeTab === 'units' && bundle && (
                <OceanCard className="p-6">
                    <form onSubmit={handleSaveSettings} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Currency Code"
                                name="currency_code"
                                defaultValue={bundle.settings.currency_code}
                                placeholder="USD"
                            />
                            <Select
                                label="Tax Mode"
                                name="tax_mode"
                                defaultValue={bundle.settings.tax_mode}
                            >
                                <option value="none">None</option>
                                <option value="vat">VAT</option>
                                <option value="gst">GST</option>
                                <option value="sales_tax">Sales Tax</option>
                            </Select>
                            <Input
                                label="Tax Percent"
                                name="tax_percent"
                                type="number"
                                step="0.01"
                                min="0"
                                max="100"
                                defaultValue={bundle.settings.tax_percent}
                            />
                            <Select
                                label="Depth Units"
                                name="units_depth"
                                defaultValue={bundle.settings.units_depth}
                            >
                                <option value="m">Meters (m)</option>
                                <option value="ft">Feet (ft)</option>
                            </Select>
                            <Select
                                label="Pressure Units"
                                name="units_pressure"
                                defaultValue={bundle.settings.units_pressure}
                            >
                                <option value="bar">Bar</option>
                                <option value="psi">PSI</option>
                            </Select>
                            <Select
                                label="Temperature Units"
                                name="units_temperature"
                                defaultValue={bundle.settings.units_temperature}
                            >
                                <option value="c">Celsius (°C)</option>
                                <option value="f">Fahrenheit (°F)</option>
                            </Select>
                            <Input
                                label="Timezone"
                                name="timezone"
                                defaultValue={bundle.settings.timezone}
                            />
                            <Input
                                label="Locale"
                                name="locale"
                                defaultValue={bundle.settings.locale}
                            />
                        </div>

                        <div className="flex justify-end">
                            <OceanButton type="submit" isLoading={saving}>
                                Save Settings
                            </OceanButton>
                        </div>
                    </form>
                </OceanCard>
            )}

            {activeTab === 'booking' && bundle && (
                <OceanCard className="p-6">
                    <form onSubmit={handleSaveBookingRules} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Booking Cutoff (hours)"
                                name="cutoff_hours"
                                type="number"
                                min="0"
                                defaultValue={bundle.booking_rules.cutoff_hours}
                            />
                            <Select
                                label="Deposit Mode"
                                name="deposit_mode"
                                defaultValue={bundle.booking_rules.deposit_mode}
                            >
                                <option value="none">None</option>
                                <option value="percent">Percentage</option>
                                <option value="fixed">Fixed Amount</option>
                            </Select>
                            <Input
                                label="Deposit Value"
                                name="deposit_value"
                                type="number"
                                step="0.01"
                                min="0"
                                defaultValue={bundle.booking_rules.deposit_value}
                            />
                            <Select
                                label="No-Show Fee Mode"
                                name="no_show_fee_mode"
                                defaultValue={bundle.booking_rules.no_show_fee_mode}
                            >
                                <option value="none">None</option>
                                <option value="percent">Percentage</option>
                                <option value="fixed">Fixed Amount</option>
                            </Select>
                            <Input
                                label="No-Show Fee Value"
                                name="no_show_fee_value"
                                type="number"
                                step="0.01"
                                min="0"
                                defaultValue={bundle.booking_rules.no_show_fee_value}
                            />
                        </div>

                        <div>
                            <label className="text-xs md:text-sm font-medium tracking-wide text-foreground/70 ml-1 mb-2 block">
                                Cancellation Policy
                            </label>
                            <textarea
                                name="cancellation_policy"
                                rows={4}
                                defaultValue={bundle.booking_rules.cancellation_policy || ''}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-foreground transition-all focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 focus:bg-white/8 backdrop-blur-xl"
                            />
                        </div>

                        <div className="flex justify-end">
                            <OceanButton type="submit" isLoading={saving}>
                                Save Booking Rules
                            </OceanButton>
                        </div>
                    </form>
                </OceanCard>
            )}

            {activeTab === 'defaults' && bundle && (
                <OceanCard className="p-6">
                    <form onSubmit={handleSaveDefaults} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Default Boat Capacity"
                                name="default_boat_capacity"
                                type="number"
                                min="1"
                                defaultValue={bundle.operation_defaults.default_boat_capacity}
                            />
                            <Input
                                label="Guide to Diver Ratio"
                                name="guide_to_diver_ratio"
                                type="number"
                                min="1"
                                defaultValue={bundle.operation_defaults.guide_to_diver_ratio}
                                hint="1 guide per X divers"
                            />
                            <Input
                                label="Instructor to Student Ratio"
                                name="instructor_to_student_ratio"
                                type="number"
                                min="1"
                                defaultValue={bundle.operation_defaults.instructor_to_student_ratio}
                                hint="1 instructor per X students"
                            />
                            <Input
                                label="Max Depth Limit (m)"
                                name="max_depth_limit_m"
                                type="number"
                                min="1"
                                defaultValue={bundle.operation_defaults.max_depth_limit_m}
                            />
                        </div>

                        <div className="flex justify-end">
                            <OceanButton type="submit" isLoading={saving}>
                                Save Defaults
                            </OceanButton>
                        </div>
                    </form>
                </OceanCard>
            )}
        </div>
    )
}
