// =====================================================
// PHASE 3: CUSTOMER CRM TYPES
// =====================================================

export type CustomerGender = 'male' | 'female' | 'other'

export type DocumentType = 'passport_id' | 'cert_card' | 'insurance' | 'doctor_letter' | 'other'

export type TimelineEventType = 'note' | 'booking' | 'certification' | 'medical' | 'other'

// =====================================================
// CUSTOMER
// =====================================================

export interface Customer {
    id: string
    dive_center_id: string
    customer_no: string | null
    first_name: string
    last_name: string
    full_name: string
    date_of_birth: string | null
    gender: CustomerGender | null
    nationality: string | null
    email: string | null
    phone: string | null
    address: string | null
    city: string | null
    country: string | null
    emergency_contact_name: string | null
    emergency_contact_phone: string | null
    emergency_contact_relationship: string | null
    notes: string | null
    created_at: string
    updated_at: string
}

export interface CustomerInsert {
    first_name: string
    last_name: string
    date_of_birth?: string | null
    gender?: CustomerGender | null
    nationality?: string | null
    email?: string | null
    phone?: string | null
    address?: string | null
    city?: string | null
    country?: string | null
    emergency_contact_name?: string | null
    emergency_contact_phone?: string | null
    emergency_contact_relationship?: string | null
    notes?: string | null
}

export interface CustomerUpdate {
    first_name?: string
    last_name?: string
    date_of_birth?: string | null
    gender?: CustomerGender | null
    nationality?: string | null
    email?: string | null
    phone?: string | null
    address?: string | null
    city?: string | null
    country?: string | null
    emergency_contact_name?: string | null
    emergency_contact_phone?: string | null
    emergency_contact_relationship?: string | null
    notes?: string | null
}

// =====================================================
// CUSTOMER FLAGS
// =====================================================

export interface CustomerFlags {
    customer_id: string
    dive_center_id: string
    medical_pending: boolean
    cert_missing: boolean
    needs_refresher: boolean
    updated_at: string
}

export interface CustomerFlagsUpdate {
    medical_pending?: boolean
    cert_missing?: boolean
    needs_refresher?: boolean
}

// =====================================================
// CUSTOMER DOCUMENTS
// =====================================================

export interface CustomerDocument {
    id: string
    dive_center_id: string
    customer_id: string
    doc_type: DocumentType
    label: string | null
    file_path: string
    file_name: string
    mime_type: string | null
    file_size: number | null
    uploaded_by: string | null
    created_at: string
}

export interface CustomerDocumentInsert {
    customer_id: string
    doc_type: DocumentType
    label?: string | null
    file_path: string
    file_name: string
    mime_type?: string | null
    file_size?: number | null
}

// =====================================================
// CUSTOMER TIMELINE
// =====================================================

export interface TimelineEvent {
    id: string
    dive_center_id: string
    customer_id: string
    event_type: TimelineEventType
    title: string
    description: string | null
    metadata: Record<string, any>
    created_by: string | null
    created_at: string
}

export interface TimelineEventInsert {
    customer_id: string
    event_type: TimelineEventType
    title: string
    description?: string | null
    metadata?: Record<string, any>
}

// =====================================================
// CUSTOMER LIST FILTERS
// =====================================================

export interface CustomerListFilters {
    search?: string
    medical_pending?: boolean
    cert_missing?: boolean
    needs_refresher?: boolean
    created_after?: string
    limit?: number
    offset?: number
}

export interface CustomerListResult {
    customers: Customer[]
    total: number
}

// =====================================================
// CUSTOMER WITH FLAGS (AGGREGATE)
// =====================================================

export interface CustomerWithFlags extends Customer {
    flags?: CustomerFlags
}
