import { supabase } from '../supabase/client'

export type DiveCenterStatus = 'pending' | 'approved' | 'suspended' | 'rejected'

export interface ProfileState {
    isAuthenticated: boolean
    isPlatformAdmin: boolean
    myDiveCenter: {
        id: string
        name: string
        status: DiveCenterStatus
    } | null
    myMembership: {
        role: string
        active: boolean
    } | null
}

export interface CreateCenterPayload {
    name: string
    email?: string
    phone?: string
    address?: string
}

export const tenantApi = {
    /**
     * Get the current user's profile state including admin status and dive center membership.
     */
    async getMyProfileState(): Promise<ProfileState> {
        const { data: { session } } = await supabase.auth.getSession()

        if (!session) {
            return {
                isAuthenticated: false,
                isPlatformAdmin: false,
                myDiveCenter: null,
                myMembership: null
            }
        }

        // 2. Platform Admin Check
        // Use maybeSingle to avoid 406 error if not found
        const { data: adminData, error: adminError } = await supabase
            .from('platform_admins')
            .select('user_id')
            .eq('user_id', session.user.id)
            .maybeSingle()

        if (adminError) console.error("Error checking admin status:", adminError)

        // 3. Membership Check
        // Use maybeSingle to avoid 406 error if not found
        const { data: membershipData, error: memberError } = await supabase
            .from('dive_center_members')
            .select(`
                role, 
                active,
                dive_centers (
                    id,
                    name,
                    status
                )
            `)
            .eq('user_id', session.user.id)
            .eq('active', true)
            .maybeSingle()

        if (memberError) console.error("Error checking membership:", memberError)

        let myDiveCenter = null
        if (membershipData?.dive_centers) {
            // dive_centers is an object because of the join, but typed as array or single depending on structure
            // In single() join, it returns an object.
            const dc = membershipData.dive_centers as any
            myDiveCenter = {
                id: dc.id,
                name: dc.name,
                status: dc.status as DiveCenterStatus
            }
        }

        return {
            isAuthenticated: true,
            isPlatformAdmin: !!adminData,
            myDiveCenter,
            myMembership: membershipData ? {
                role: membershipData.role,
                active: membershipData.active
            } : null
        }
    },

    /**
     * Create a new dive center via RPC transaction.
     */
    async createDiveCenter(payload: CreateCenterPayload): Promise<string> {
        const { data, error } = await supabase.rpc('create_dive_center_transaction', {
            center_name: payload.name,
            center_email: payload.email || null,
            center_phone: payload.phone || null,
            center_address: payload.address || null
        })

        if (error) throw error
        return data as string // Returns the new center ID
    },

    /**
     * Upload a document to the dive center's folder.
     */
    async uploadCenterDocument(centerId: string, file: File, label: string) {
        const fileExt = file.name.split('.').pop()
        const fileName = `${centerId}/${Date.now()}-${label}.${fileExt}`

        const { error: uploadError } = await supabase.storage
            .from('dive-center-docs')
            .upload(fileName, file)

        if (uploadError) throw uploadError

        // Log the upload
        await supabase.from('audit_logs').insert({
            dive_center_id: centerId,
            action: 'DOC_UPLOADED',
            entity_type: 'document',
            metadata: { file_name: fileName, label }
        })

        return fileName
    },

    /**
     * List all dive centers (Admin only).
     */
    async listDiveCentersForAdmin(statusFilter?: DiveCenterStatus) {
        let query = supabase
            .from('dive_centers')
            .select('*')
            .order('created_at', { ascending: false })

        if (statusFilter) {
            query = query.eq('status', statusFilter)
        }

        const { data, error } = await query
        if (error) throw error
        return data
    },

    /**
     * updates status (Admin only).
     */
    async adminUpdateCenterStatus(centerId: string, newStatus: DiveCenterStatus) {
        const { error } = await supabase
            .from('dive_centers')
            .update({ status: newStatus })
            .eq('id', centerId)

        if (error) throw error

        // Audit log
        await supabase.from('audit_logs').insert({
            dive_center_id: centerId,
            action: 'CENTER_STATUS_CHANGED',
            entity_type: 'dive_center',
            entity_id: centerId,
            metadata: { new_status: newStatus }
        })
    },

    /**
     * Get single center details (Admin or Owner pending view)
     */
    async getDiveCenterDetails(centerId: string) {
        const { data, error } = await supabase
            .from('dive_centers')
            .select('*')
            .eq('id', centerId)
            .single()

        if (error) throw error
        return data
    },

    /**
     * List documents for a center (Admin or Owner)
     */
    async listCenterDocuments(centerId: string) {
        const { data, error } = await supabase.storage
            .from('dive-center-docs')
            .list(centerId + '/')

        if (error) throw error
        return data
    }
}
