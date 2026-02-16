// =====================================================
// PHASE 4: REGISTRATION TYPES
// =====================================================

export type RegistrationLinkStatus = 'active' | 'revoked' | 'expired';
export type RegistrationSource = 'online' | 'walk_in';
export type RegistrationStatus = 'submitted' | 'reviewed' | 'converted' | 'cancelled';
export type RegistrationEventType =
    | 'submitted'
    | 'email_sent'
    | 'customer_created'
    | 'customer_matched'
    | 'duplicate_matched'
    | 'status_changed'
    | 'reviewed';

// =====================================================
// REGISTRATION LINK
// =====================================================

export interface RegistrationLink {
    id: string;
    dive_center_id: string;
    slug: string;
    token_hash: string;
    token_hint: string | null;
    status: RegistrationLinkStatus;
    expires_at: string | null;
    max_uses: number | null;
    uses_count: number;
    created_by: string | null;
    created_at: string;
    updated_at: string;
}

export interface CreateRegistrationLinkInput {
    slug: string;
    raw_token: string; // Only used client-side, never sent to DB
    expires_at?: string | null;
    max_uses?: number | null;
}

export interface RegistrationLinkWithUrl extends RegistrationLink {
    public_url: string;
    embed_code: string;
}

// =====================================================
// REGISTRATION
// =====================================================

export interface Registration {
    id: string;
    dive_center_id: string;
    source: RegistrationSource;
    status: RegistrationStatus;

    // Dates
    arrival_date: string | null;
    departure_date: string | null;

    // Personal Info
    full_name: string;
    first_name: string | null;
    last_name: string | null;
    date_of_birth: string | null;
    nationality: string | null;

    // Contact
    email: string | null;
    phone: string | null;
    address: string | null;

    // Emergency Contact
    emergency_contact_name: string | null;
    emergency_contact_phone: string | null;

    // Diving Info
    certification_level: string | null;
    cert_agency: string | null;
    last_dive_date: string | null;
    nitrox_certified: boolean | null;

    // Medical
    medical_questions: Record<string, any>;
    medical_requires_doctor: boolean;

    // Consent
    marketing_consent: boolean;

    // Notes
    notes: string | null;

    // Link to CRM
    created_customer_id: string | null;

    // Metadata
    created_at: string;
    updated_at: string;
}

export interface CreateRegistrationInput {
    source: RegistrationSource;
    arrival_date?: string | null;
    departure_date?: string | null;
    full_name: string;
    first_name?: string | null;
    last_name?: string | null;
    date_of_birth?: string | null;
    nationality?: string | null;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    emergency_contact_name?: string | null;
    emergency_contact_phone?: string | null;
    certification_level?: string | null;
    cert_agency?: string | null;
    last_dive_date?: string | null;
    nitrox_certified?: boolean | null;
    medical_questions?: Record<string, any>;
    medical_requires_doctor?: boolean;
    marketing_consent?: boolean;
    notes?: string | null;
}

export interface UpdateRegistrationInput {
    status?: RegistrationStatus;
    notes?: string | null;
}

// =====================================================
// REGISTRATION EVENT
// =====================================================

export interface RegistrationEvent {
    id: string;
    dive_center_id: string;
    registration_id: string;
    event_type: RegistrationEventType;
    metadata: Record<string, any>;
    created_at: string;
}

// =====================================================
// PUBLIC REGISTRATION FORM
// =====================================================

export interface PublicRegistrationFormData {
    // Required
    full_name: string;

    // Dates
    arrival_date?: string;
    departure_date?: string;

    // Personal
    date_of_birth?: string;
    nationality?: string;

    // Contact
    email?: string;
    phone?: string;
    address?: string;

    // Emergency
    emergency_contact_name?: string;
    emergency_contact_phone?: string;

    // Diving
    certification_level?: string;
    cert_agency?: string;
    last_dive_date?: string;
    nitrox_certified?: boolean;

    // Medical Questions
    medical_heart_condition?: boolean;
    medical_respiratory_condition?: boolean;
    medical_ear_problems?: boolean;
    medical_diabetes?: boolean;
    medical_epilepsy?: boolean;
    medical_medications?: boolean;
    medical_other?: boolean;
    medical_details?: string;

    // Consent
    marketing_consent?: boolean;
}

// =====================================================
// EDGE FUNCTION RESPONSES
// =====================================================

export interface ValidateRegistrationLinkResponse {
    ok: boolean;
    center?: {
        id: string;
        name: string;
        logo_url?: string;
        contact_email?: string;
    };
    constraints?: {
        expires_at: string | null;
        max_uses: number | null;
        uses_count: number;
    };
    error?: string;
}

export interface SubmitRegistrationResponse {
    success: boolean;
    registration_id?: string;
    customer_id?: string;
    matched_existing_customer?: boolean;
    error?: string;
}

// =====================================================
// LIST FILTERS
// =====================================================

export interface RegistrationListFilters {
    source?: RegistrationSource;
    status?: RegistrationStatus;
    search?: string;
    from_date?: string;
    to_date?: string;
    limit?: number;
    offset?: number;
}

// =====================================================
// UPGRADED WALK-IN TYPES
// =====================================================

export type DiverStatus = 'certified' | 'student_course' | 'discover_scuba' | 'snorkeler';

export interface MedicalQuestions {
    // Page 1: Initial Screening
    q1_lungs_heart_covid: boolean;
    q2_over_45: boolean;
    q3_exercise_struggle: boolean;
    q4_eyes_ears_sinus: boolean;
    q5_surgery_12m: boolean;
    q6_neurologic: boolean;
    q7_psychological: boolean;
    q8_back_hernia_diabetes: boolean;
    q9_stomach_intestine: boolean;
    q10_medications: boolean;

    // Follow-up Boxes (Dynamic based on Page 1)
    box_a?: {
        chest_surgery: boolean;
        asthma_wheezing: boolean;
        heart_condition: boolean;
        bronchitis_emphysema: boolean;
        covid_19: boolean;
    };
    box_b?: {
        smokes: boolean;
        high_cholesterol: boolean;
        high_blood_pressure: boolean;
        family_history_heart: boolean;
    };
    box_c?: {
        sinus_surgery: boolean;
        ear_disease: boolean;
        sinusitis: boolean;
        eye_surgery: boolean;
    };
    box_d?: {
        head_injury: boolean;
        neurologic_disease: boolean;
        migraines: boolean;
        blackouts_fainting: boolean;
        epilepsy_seizures: boolean;
    };
    box_e?: {
        psychological_treatment: boolean;
        depression_suicidal: boolean;
        mental_health_condition: boolean;
        addiction_drugs_alcohol: boolean;
    };
    box_f?: {
        back_problems: boolean;
        spinal_surgery: boolean;
        diabetes: boolean;
        hernia: boolean;
        ulcers: boolean;
    };
    box_g?: {
        ostomy_surgery: boolean;
        dehydration: boolean;
        stomach_ulcers: boolean;
        heartburn_reflux: boolean;
        colitis_crohns: boolean;
        bariatric_surgery: boolean;
    };

    other_condition_details: string;

    // Participant Declaration & Metadata
    participant_signature?: string;
    participant_signature_image?: string;
    participant_date?: string;
    instructor_name?: string;
    facility_name?: string;

    // Physician Evaluation Data (for center to record once received)
    physician_evaluation_completed?: boolean;
    physician_result?: 'approved' | 'not_approved';
    physician_name?: string;
    physician_specialty?: string;
    physician_clinic?: string;
    physician_phone?: string;
    physician_email?: string;
    physician_address?: string;
    physician_date?: string;
}

export interface GearSizing {
    height_cm: string;
    weight_kg: string;
    wetsuit_size: string;
    bcd_size: string;
    fins_size: string;
    mask_prescription: string;
}

export interface WalkInRegistrationFormData {
    // Basic Info
    first_name: string;
    last_name: string;
    full_name: string;
    date_of_birth: string;
    nationality: string;
    email: string;
    phone: string;
    whatsapp: string;
    address: string;
    country_of_residence: string;

    // Emergency Contact
    emergency_contact_name: string;
    emergency_contact_relationship: string;
    emergency_contact_phone: string;
    emergency_contact_email: string;

    // Diver Status
    diver_status: DiverStatus;
    cert_agency: string;
    cert_level: string;
    cert_number: string;
    last_dive_date: string;
    total_dives: string;
    nitrox_certified: boolean;
    max_depth_experience_m: string;

    // Medical
    medical_questions: MedicalQuestions;
    medical_requires_doctor: boolean;
    medical_filled: boolean;

    // Waiver
    waiver_signed: boolean;
    waiver_signature_name: string;
    waiver_signature_image?: string;
    waiver_signed_at: string | null;

    // Visit Details
    arrival_date: string;
    departure_date: string;
    interests: string[]; // fun_dives, courses, refresher, snorkeling, photos_video
    hotel_name: string;
    pickup_location: string;
    internal_notes: string;

    // Gear
    gear: GearSizing;

    // Mode
    isIncompleteMode: boolean;
}
