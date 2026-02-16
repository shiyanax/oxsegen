import { supabase } from '../supabase/client'
import type {
    Customer,
    CustomerInsert,
    CustomerUpdate,
    CustomerFlags,
    CustomerFlagsUpdate,
    CustomerDocument,
    CustomerDocumentInsert,
    TimelineEvent,
    TimelineEventInsert,
    CustomerListFilters,
    CustomerListResult,
    CustomerWithFlags,
    DocumentType
} from '../../types/customers'

// =====================================================
// HELPER: Get Dive Center ID
// =====================================================

async function getDiveCenterId(): Promise<string> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data: membership } = await supabase
        .from('dive_center_members')
        .select('dive_center_id')
        .eq('user_id', user.id)
        .eq('active', true)
        .single()

    if (!membership) throw new Error('No dive center membership found')
    return membership.dive_center_id
}

// =====================================================
// CUSTOMERS
// =====================================================

export async function listCustomers(filters: CustomerListFilters = {}): Promise<CustomerListResult> {
    const diveCenterId = await getDiveCenterId()

    let query = supabase
        .from('customers')
        .select('*, flags:customer_flags(*)', { count: 'exact' })
        .eq('dive_center_id', diveCenterId)

    // Search filter
    if (filters.search) {
        const searchTerm = `%${filters.search}%`
        query = query.or(`first_name.ilike.${searchTerm},last_name.ilike.${searchTerm},full_name.ilike.${searchTerm},email.ilike.${searchTerm},phone.ilike.${searchTerm}`)
    }

    // Date filter
    if (filters.created_after) {
        query = query.gte('created_at', filters.created_after)
    }

    // Order by created_at desc
    query = query.order('created_at', { ascending: false })

    // Pagination
    if (filters.limit) {
        query = query.limit(filters.limit)
    }
    if (filters.offset) {
        query = query.range(filters.offset, filters.offset + (filters.limit || 50) - 1)
    }

    const { data, error, count } = await query

    if (error) throw new Error(error.message)

    let customers = (data || []) as CustomerWithFlags[]

    // Filter by flags (client-side since flags are in separate table)
    if (filters.medical_pending !== undefined || filters.cert_missing !== undefined || filters.needs_refresher !== undefined) {
        customers = customers.filter(customer => {
            if (!customer.flags) return false

            if (filters.medical_pending !== undefined && customer.flags.medical_pending !== filters.medical_pending) {
                return false
            }
            if (filters.cert_missing !== undefined && customer.flags.cert_missing !== filters.cert_missing) {
                return false
            }
            if (filters.needs_refresher !== undefined && customer.flags.needs_refresher !== filters.needs_refresher) {
                return false
            }
            return true
        })
    }

    return {
        customers: customers as Customer[],
        total: count || 0
    }
}

export async function getCustomer(customerId: string): Promise<CustomerWithFlags> {
    const { data, error } = await supabase
        .from('customers')
        .select('*, flags:customer_flags(*)')
        .eq('id', customerId)
        .single()

    if (error) throw new Error(error.message)
    if (!data) throw new Error('Customer not found')

    return data as CustomerWithFlags
}

export async function createCustomer(payload: CustomerInsert): Promise<Customer> {
    const diveCenterId = await getDiveCenterId()
    const { data: { user } } = await supabase.auth.getUser()

    // Insert customer
    const { data: customer, error: customerError } = await supabase
        .from('customers')
        .insert({
            dive_center_id: diveCenterId,
            ...payload
        })
        .select()
        .single()

    if (customerError) throw new Error(customerError.message)
    if (!customer) throw new Error('Failed to create customer')

    // Create default flags
    const { error: flagsError } = await supabase
        .from('customer_flags')
        .insert({
            customer_id: customer.id,
            dive_center_id: diveCenterId,
            medical_pending: false,
            cert_missing: false,
            needs_refresher: false
        })

    if (flagsError) {
        // Rollback customer creation if flags fail
        await supabase.from('customers').delete().eq('id', customer.id)
        throw new Error(flagsError.message)
    }

    return customer as Customer
}

export async function updateCustomer(customerId: string, payload: CustomerUpdate): Promise<Customer> {
    const { data, error } = await supabase
        .from('customers')
        .update(payload)
        .eq('id', customerId)
        .select()
        .single()

    if (error) throw new Error(error.message)
    if (!data) throw new Error('Customer not found')

    return data as Customer
}

export async function deleteCustomer(customerId: string): Promise<void> {
    const { error } = await supabase
        .from('customers')
        .delete()
        .eq('id', customerId)

    if (error) throw new Error(error.message)
}

// =====================================================
// CUSTOMER FLAGS
// =====================================================

export async function getCustomerFlags(customerId: string): Promise<CustomerFlags> {
    const { data, error } = await supabase
        .from('customer_flags')
        .select('*')
        .eq('customer_id', customerId)
        .single()

    if (error) throw new Error(error.message)
    if (!data) throw new Error('Customer flags not found')

    return data as CustomerFlags
}

export async function updateCustomerFlags(customerId: string, payload: CustomerFlagsUpdate): Promise<CustomerFlags> {
    const { data, error } = await supabase
        .from('customer_flags')
        .update(payload)
        .eq('customer_id', customerId)
        .select()
        .single()

    if (error) throw new Error(error.message)
    if (!data) throw new Error('Customer flags not found')

    return data as CustomerFlags
}

// =====================================================
// CUSTOMER DOCUMENTS
// =====================================================

export async function listCustomerDocuments(customerId: string): Promise<CustomerDocument[]> {
    const { data, error } = await supabase
        .from('customer_documents')
        .select('*')
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)
    return (data || []) as CustomerDocument[]
}

export async function uploadCustomerDocument(
    customerId: string,
    docType: DocumentType,
    file: File,
    label?: string
): Promise<CustomerDocument> {
    const diveCenterId = await getDiveCenterId()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    // Generate file path: {dive_center_id}/{customer_id}/{doc_type}/{filename}
    const fileExt = file.name.split('.').pop()
    const timestamp = Date.now()
    const fileName = `${timestamp}.${fileExt}`
    const filePath = `${diveCenterId}/${customerId}/${docType}/${fileName}`

    // Upload to storage
    const { error: uploadError } = await supabase.storage
        .from('customer-documents')
        .upload(filePath, file, {
            upsert: false,
            contentType: file.type
        })

    if (uploadError) throw new Error(uploadError.message)

    // Create document record
    const { data: document, error: docError } = await supabase
        .from('customer_documents')
        .insert({
            dive_center_id: diveCenterId,
            customer_id: customerId,
            doc_type: docType,
            label: label || file.name,
            file_path: filePath,
            file_name: file.name,
            mime_type: file.type,
            file_size: file.size,
            uploaded_by: user.id
        })
        .select()
        .single()

    if (docError) {
        // Rollback storage upload if database insert fails
        await supabase.storage.from('customer-documents').remove([filePath])
        throw new Error(docError.message)
    }

    return document as CustomerDocument
}

export async function getDocumentUrl(filePath: string): Promise<string> {
    const { data } = await supabase.storage
        .from('customer-documents')
        .createSignedUrl(filePath, 3600) // 1 hour expiry

    if (!data) throw new Error('Failed to generate download URL')
    return data.signedUrl
}

export async function deleteCustomerDocument(documentId: string): Promise<void> {
    // Get document to retrieve file_path
    const { data: document, error: fetchError } = await supabase
        .from('customer_documents')
        .select('file_path')
        .eq('id', documentId)
        .single()

    if (fetchError) throw new Error(fetchError.message)
    if (!document) throw new Error('Document not found')

    // Delete from storage
    const { error: storageError } = await supabase.storage
        .from('customer-documents')
        .remove([document.file_path])

    if (storageError) {
        console.error('Failed to delete file from storage:', storageError)
        // Continue to delete database record even if storage delete fails
    }

    // Delete database record
    const { error: dbError } = await supabase
        .from('customer_documents')
        .delete()
        .eq('id', documentId)

    if (dbError) throw new Error(dbError.message)
}

// =====================================================
// CUSTOMER TIMELINE (PLACEHOLDER)
// =====================================================

export async function listTimelineEvents(customerId: string): Promise<TimelineEvent[]> {
    const { data, error } = await supabase
        .from('customer_timeline_events')
        .select('*')
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)
    return (data || []) as TimelineEvent[]
}

export async function createTimelineEvent(payload: TimelineEventInsert): Promise<TimelineEvent> {
    const diveCenterId = await getDiveCenterId()
    const { data: { user } } = await supabase.auth.getUser()

    const { data, error } = await supabase
        .from('customer_timeline_events')
        .insert({
            dive_center_id: diveCenterId,
            created_by: user?.id || null,
            metadata: {},
            ...payload
        })
        .select()
        .single()

    if (error) throw new Error(error.message)
    return data as TimelineEvent
}
