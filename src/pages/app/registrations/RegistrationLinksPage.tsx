import { useEffect, useState } from 'react'
import { OceanCard, OceanButton, OceanBadge } from '../../../components/ocean'
import { OceanPageHeader } from '../../../components/ocean/OceanPageHeader'
import { Plus, Trash2, Copy, ExternalLink, Loader2, Calendar, Hash, ShieldCheck, RefreshCw } from 'lucide-react'
import {
    listRegistrationLinks,
    createRegistrationLink,
    deleteRegistrationLink,
    updateRegistrationLinkStatus,
    generateRegistrationToken,
    getRegistrationPublicUrl,
    getRegistrationEmbedCode
} from '../../../lib/api/registrations'
import type { RegistrationLink } from '../../../types/registrations'
import { toast } from 'react-hot-toast'
import { supabase } from '../../../lib/supabase/client'

export function RegistrationLinksPage() {
    const [links, setLinks] = useState<RegistrationLink[]>([])
    const [loading, setLoading] = useState(true)
    const [creating, setCreating] = useState(false)
    const [publicSlug, setPublicSlug] = useState<string>('')
    const [newToken, setNewToken] = useState<string | null>(null)

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            setLoading(true)
            // Fetch center info for slug
            const { data: center } = await supabase
                .from('dive_centers')
                .select('public_slug')
                .single()

            if (center?.public_slug) {
                setPublicSlug(center.public_slug)
            }

            const result = await listRegistrationLinks()
            setLinks(result)
        } catch (error: any) {
            toast.error(error.message || 'Failed to load links')
        } finally {
            setLoading(false)
        }
    }

    const handleCreateLink = async () => {
        if (!publicSlug) {
            toast.error('Dive center public slug not configured. Please contact support.')
            return
        }

        try {
            setCreating(true)
            const raw_token = generateRegistrationToken()
            const { link } = await createRegistrationLink({
                slug: `${publicSlug}-${Math.random().toString(36).substring(2, 6)}`,
                raw_token: raw_token,
                max_uses: null, // Unlimited for now
                expires_at: null // No expiry for now
            })

            setLinks([link, ...links])
            setNewToken(raw_token)
            toast.success('Registration link created!')
        } catch (error: any) {
            toast.error(error.message || 'Failed to create link')
        } finally {
            setCreating(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this link? This cannot be undone.')) return
        try {
            await deleteRegistrationLink(id)
            setLinks(links.filter(l => l.id !== id))
            toast.success('Link deleted')
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete link')
        }
    }

    const copyToClipboard = (text: string, msg: string = 'Copied to clipboard') => {
        navigator.clipboard.writeText(text)
        toast.success(msg)
    }

    return (
        <div className="space-y-6">
            <OceanPageHeader
                title="Public Links"
                description="Manage secure URLs for public customer registration"
                actions={
                    <OceanButton onClick={handleCreateLink} disabled={creating}>
                        {creating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                        Generate New Link
                    </OceanButton>
                }
            />

            {/* Warning for new token */}
            {newToken && (
                <OceanCard className="p-4 border-primary/30 bg-primary/5 shadow-[0_0_20px_rgba(0,166,215,0.1)]">
                    <div className="flex items-start gap-4">
                        <div className="p-2 bg-primary/20 rounded-lg">
                            <ShieldCheck className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-white">Security Alert: Raw Token Generated</h4>
                            <p className="text-sm text-white/70 mt-1">
                                We've generated a new secure registration link. Copy the URL below now.
                                For security, the exact token will <b>never</b> be shown again.
                            </p>
                            <div className="mt-3 flex items-center gap-2">
                                <code className="flex-1 bg-black/40 p-2 rounded border border-white/10 text-xs text-primary truncate">
                                    {newToken}
                                </code>
                                <OceanButton size="sm" variant="secondary" onClick={() => copyToClipboard(newToken, 'Token copied')}>
                                    <Copy className="h-3.5 w-3.5 mr-2" />
                                    Copy Token
                                </OceanButton>
                                <OceanButton size="sm" variant="ghost" onClick={() => setNewToken(null)}>
                                    Dismiss
                                </OceanButton>
                            </div>
                        </div>
                    </div>
                </OceanCard>
            )}

            {/* List */}
            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : links.length === 0 ? (
                <OceanCard className="p-12 text-center text-white/40">
                    <Hash className="h-12 w-12 mx-auto mb-4 opacity-20" />
                    <p>No active registration links. Create one to start accepting online registrations.</p>
                </OceanCard>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {links.map((link) => (
                        <OceanCard key={link.id} className="p-4 md:p-5">
                            <div className="flex flex-col md:flex-row gap-6">
                                <div className="flex-1 min-w-0 space-y-3">
                                    <div className="flex items-center gap-3">
                                        <h3 className="font-semibold text-white truncate max-w-[200px]">
                                            {link.slug}
                                        </h3>
                                        <OceanBadge variant={link.status === 'active' ? 'success' : 'secondary'} size="sm">
                                            {link.status}
                                        </OceanBadge>
                                        <span className="text-xs text-white/30 hidden sm:inline">
                                            Hint: ...{link.token_hint}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                                        <div className="space-y-1">
                                            <p className="text-white/40 text-xs uppercase tracking-wider">Uses</p>
                                            <p className="text-white">{link.uses_count} {link.max_uses ? `/ ${link.max_uses}` : '(Unlimited)'}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-white/40 text-xs uppercase tracking-wider">Expires</p>
                                            <p className="text-white">{link.expires_at ? new Date(link.expires_at).toLocaleDateString() : 'Never'}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-white/40 text-xs uppercase tracking-wider">Created</p>
                                            <p className="text-white">{new Date(link.created_at).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6">
                                    <OceanButton
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => copyToClipboard(getRegistrationPublicUrl(link.slug, 'YOUR_TOKEN'), 'Base URL copied. Replace YOUR_TOKEN with the one saved above.')}
                                        disabled={!!newToken}
                                        title="Copy Public URL"
                                    >
                                        <Copy className="h-4 w-4" />
                                    </OceanButton>
                                    <OceanButton
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => copyToClipboard(getRegistrationEmbedCode(link.slug, 'YOUR_TOKEN'), 'Embed code copied')}
                                        disabled={!!newToken}
                                        title="Copy Embed Code"
                                    >
                                        <ExternalLink className="h-4 w-4" />
                                    </OceanButton>
                                    <OceanButton
                                        variant="ghost"
                                        size="sm"
                                        className="text-white/40 hover:text-red-400 hover:bg-red-400/10"
                                        onClick={() => handleDelete(link.id)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </OceanButton>
                                </div>
                            </div>
                        </OceanCard>
                    ))}
                </div>
            )}
        </div>
    )
}
