// =====================================================
// PHASE 4: REGISTRATION API
// =====================================================

import { supabase } from '../supabase/client';
import type {
    RegistrationLink,
    CreateRegistrationLinkInput,
    Registration,
    CreateRegistrationInput,
    UpdateRegistrationInput,
    RegistrationListFilters,
    RegistrationEvent,
    ValidateRegistrationLinkResponse,
    SubmitRegistrationResponse,
    PublicRegistrationFormData,
    WalkInRegistrationFormData
} from '../../types/registrations';

// =====================================================
// REGISTRATION LINKS
// =====================================================

/**
 * Generate a secure random token
 */
export function generateRegistrationToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Hash a token (client-side, for display purposes only)
 * Real hashing happens server-side
 */
export async function hashToken(token: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(token);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * List registration links for current dive center
 */
export async function listRegistrationLinks(): Promise<RegistrationLink[]> {
    const { data, error } = await supabase
        .from('registration_links')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
}

/**
 * Create a new registration link
 */
export async function createRegistrationLink(
    input: CreateRegistrationLinkInput
): Promise<{ link: RegistrationLink; raw_token: string }> {
    const raw_token = input.raw_token;
    const token_hash = await hashToken(raw_token);
    const token_hint = raw_token.slice(-4);

    const { data, error } = await supabase
        .from('registration_links')
        .insert({
            slug: input.slug,
            token_hash,
            token_hint,
            expires_at: input.expires_at,
            max_uses: input.max_uses,
        })
        .select()
        .single();

    if (error) throw new Error(error.message);
    return { link: data, raw_token };
}

/**
 * Update registration link status
 */
export async function updateRegistrationLinkStatus(
    id: string,
    status: 'active' | 'revoked' | 'expired'
): Promise<RegistrationLink> {
    const { data, error } = await supabase
        .from('registration_links')
        .update({ status })
        .eq('id', id)
        .select()
        .single();

    if (error) throw new Error(error.message);
    return data;
}

/**
 * Delete a registration link
 */
export async function deleteRegistrationLink(id: string): Promise<void> {
    const { error } = await supabase
        .from('registration_links')
        .delete()
        .eq('id', id);

    if (error) throw new Error(error.message);
}

/**
 * Get public URL for a registration link
 */
export function getRegistrationPublicUrl(slug: string, token: string): string {
    const baseUrl = window.location.origin;
    return `${baseUrl}/r/${slug}/${token}`;
}

/**
 * Get embed code for a registration link
 */
export function getRegistrationEmbedCode(slug: string, token: string): string {
    const url = getRegistrationPublicUrl(slug, token);
    return `<iframe src="${url}" width="100%" height="800" frameborder="0" style="border: 1px solid #e5e7eb; border-radius: 8px;"></iframe>`;
}

// =====================================================
// HELPERS
// =====================================================

async function getDiveCenterId(): Promise<string> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data: membership } = await supabase
        .from('dive_center_members')
        .select('dive_center_id')
        .eq('user_id', user.id)
        .eq('active', true)
        .single();

    if (!membership) throw new Error('No dive center membership found');
    return membership.dive_center_id;
}

// =====================================================
// REGISTRATIONS
// =====================================================

/**
 * List registrations for current dive center
 */
export async function listRegistrations(
    filters?: RegistrationListFilters
): Promise<{ registrations: Registration[]; total: number }> {
    let query = supabase
        .from('registrations')
        .select('*', { count: 'exact' });

    if (filters?.source) {
        query = query.eq('source', filters.source);
    }

    if (filters?.status) {
        query = query.eq('status', filters.status);
    }

    if (filters?.search) {
        query = query.or(`full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`);
    }

    if (filters?.from_date) {
        query = query.gte('created_at', filters.from_date);
    }

    if (filters?.to_date) {
        query = query.lte('created_at', filters.to_date);
    }

    query = query.order('created_at', { ascending: false });

    if (filters?.limit) {
        query = query.limit(filters.limit);
    }

    if (filters?.offset) {
        query = query.range(filters.offset, filters.offset + (filters.limit || 50) - 1);
    }

    const { data, error, count } = await query;

    if (error) throw new Error(error.message);
    return { registrations: data || [], total: count || 0 };
}

/**
 * Get a single registration by ID
 */
export async function getRegistration(id: string): Promise<Registration> {
    const { data, error } = await supabase
        .from('registrations')
        .select('*')
        .eq('id', id)
        .single();

    if (error) throw new Error(error.message);
    return data;
}

/**
 * Create a complex walk-in registration with customer matching
 */
export async function createWalkInRegistration(
    payload: WalkInRegistrationFormData
): Promise<SubmitRegistrationResponse> {
    const dive_center_id = await getDiveCenterId();

    // 1. Attempt to match customer
    let customerId: string | null = null;
    let matchedExisting = false;

    // Try Email
    if (payload.email) {
        const { data } = await supabase
            .from('customers')
            .select('id')
            .eq('dive_center_id', dive_center_id)
            .eq('email', payload.email)
            .maybeSingle();
        if (data) customerId = data.id;
    }

    // Try Phone
    if (!customerId && payload.phone) {
        const { data } = await supabase
            .from('customers')
            .select('id')
            .eq('dive_center_id', dive_center_id)
            .eq('phone', payload.phone)
            .maybeSingle();
        if (data) customerId = data.id;
    }

    // Try Name + DOB
    if (!customerId && payload.full_name && payload.date_of_birth) {
        const { data } = await supabase
            .from('customers')
            .select('id')
            .eq('dive_center_id', dive_center_id)
            .ilike('full_name', payload.full_name)
            .eq('date_of_birth', payload.date_of_birth)
            .maybeSingle();
        if (data) customerId = data.id;
    }

    // 2. Upsert Customer
    const customerData: any = {
        dive_center_id,
        first_name: payload.first_name || payload.full_name.split(' ')[0],
        last_name: payload.last_name || payload.full_name.split(' ').slice(1).join(' '),
        full_name: payload.full_name,
        date_of_birth: payload.date_of_birth || null,
        nationality: payload.nationality || null,
        email: payload.email || null,
        phone: payload.phone || null,
        address: payload.address || null,
        emergency_contact_name: payload.emergency_contact_name || null,
        emergency_contact_phone: payload.emergency_contact_phone || null,
    };

    if (customerId) {
        matchedExisting = true;
        // Update only null/empty fields
        const { data: existing } = await supabase.from('customers').select('*').eq('id', customerId).single();
        const updateData: any = {};
        for (const key in customerData) {
            if (!existing[key]) {
                updateData[key] = customerData[key];
            }
        }
        if (Object.keys(updateData).length > 0) {
            await supabase.from('customers').update(updateData).eq('id', customerId);
        }
    } else {
        const { data: newCustomer, error: createError } = await supabase
            .from('customers')
            .insert(customerData)
            .select()
            .single();
        if (createError) throw new Error(createError.message);
        customerId = newCustomer.id as string;
    }

    // 3. Update flags
    const lastDiveDate = payload.last_dive_date ? new Date(payload.last_dive_date) : null;
    const needsRefresher = lastDiveDate ? (new Date().getTime() - lastDiveDate.getTime() > 365 * 24 * 60 * 60 * 1000) : false;
    const certMissing = payload.diver_status === 'certified' && !payload.cert_level;

    const flags = {
        medical_pending: payload.medical_requires_doctor || Object.values(payload.medical_questions).some(v => v === true),
        cert_missing: certMissing,
        needs_refresher: needsRefresher,
    };

    const { data: existingFlags } = await supabase.from('customer_flags').select('id').eq('customer_id', customerId).maybeSingle();
    if (existingFlags) {
        await supabase.from('customer_flags').update(flags).eq('customer_id', customerId);
    } else {
        await supabase.from('customer_flags').insert({ customer_id: customerId, dive_center_id, ...flags });
    }

    // 4. Insert registration
    const registrationData = {
        dive_center_id,
        source: 'walk_in',
        status: 'submitted',
        arrival_date: payload.arrival_date || null,
        departure_date: payload.departure_date || null,
        full_name: payload.full_name,
        first_name: payload.first_name || null,
        last_name: payload.last_name || null,
        date_of_birth: payload.date_of_birth || null,
        nationality: payload.nationality || null,
        email: payload.email || null,
        phone: payload.phone || null,
        emergency_contact_name: payload.emergency_contact_name || null,
        emergency_contact_phone: payload.emergency_contact_phone || null,
        cert_agency: payload.cert_agency || null,
        certification_level: payload.cert_level || null,
        last_dive_date: payload.last_dive_date || null,
        nitrox_certified: payload.nitrox_certified || false,
        medical_questions: payload.medical_questions,
        medical_requires_doctor: flags.medical_pending,
        notes: payload.internal_notes || null,
        created_customer_id: customerId,
        metadata: {
            interests: payload.interests,
            hotel: payload.hotel_name,
            pickup: payload.pickup_location,
            gear: payload.gear,
            whatsapp: payload.whatsapp,
            emergency_relationship: payload.emergency_contact_relationship,
            emergency_email: payload.emergency_contact_email,
            country_residence: payload.country_of_residence,
            waiver: {
                signed: payload.waiver_signed,
                name: payload.waiver_signature_name,
                date: payload.waiver_signed_at
            }
        }
    };

    const { data: registration, error: regError } = await supabase
        .from('registrations')
        .insert(registrationData)
        .select()
        .single();

    if (regError) throw new Error(regError.message);

    // 5. Waiver Signature (Optional if signed)
    if (payload.waiver_signed) {
        await supabase.from('waiver_signatures').insert({
            dive_center_id,
            customer_id: customerId,
            registration_id: registration.id,
            signature_name: payload.waiver_signature_name,
            signed_at: payload.waiver_signed_at || new Date().toISOString()
        });
    }

    // 6. Log event
    await supabase.from('registration_events').insert({
        dive_center_id,
        registration_id: registration.id,
        event_type: matchedExisting ? 'customer_matched' : 'customer_created',
        metadata: { customer_id: customerId }
    });

    return {
        success: true,
        registration_id: registration.id,
        customer_id: customerId,
        matched_existing_customer: matchedExisting
    };
}

/**
 * Update a registration
 */
export async function updateRegistration(
    id: string,
    input: UpdateRegistrationInput
): Promise<Registration> {
    const { data, error } = await supabase
        .from('registrations')
        .update(input)
        .eq('id', id)
        .select()
        .single();

    if (error) throw new Error(error.message);
    return data;
}

/**
 * Delete a registration
 */
export async function deleteRegistration(id: string): Promise<void> {
    const { error } = await supabase
        .from('registrations')
        .delete()
        .eq('id', id);

    if (error) throw new Error(error.message);
}

// =====================================================
// REGISTRATION EVENTS
// =====================================================

/**
 * List events for a registration
 */
export async function listRegistrationEvents(
    registration_id: string
): Promise<RegistrationEvent[]> {
    const { data, error } = await supabase
        .from('registration_events')
        .select('*')
        .eq('registration_id', registration_id)
        .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
}

// =====================================================
// PUBLIC REGISTRATION (via Edge Functions)
// =====================================================

/**
 * Validate a public registration link
 */
export async function validatePublicRegistrationLink(
    slug: string,
    token: string
): Promise<ValidateRegistrationLinkResponse> {
    try {
        const { data, error } = await supabase.functions.invoke('validate-registration-link', {
            body: { slug, token }
        });

        if (error) throw error;
        return data;
    } catch (error: any) {
        return {
            ok: false,
            error: error.message || 'Failed to validate registration link'
        };
    }
}

/**
 * Submit a public registration
 */
export async function submitPublicRegistration(
    slug: string,
    token: string,
    formData: PublicRegistrationFormData
): Promise<SubmitRegistrationResponse> {
    try {
        const { data, error } = await supabase.functions.invoke('submit-registration', {
            body: { slug, token, payload: formData }
        });

        if (error) throw error;
        return data;
    } catch (error: any) {
        return {
            success: false,
            error: error.message || 'Failed to submit registration'
        };
    }
}
/**
 * Mark a registration as converted and link to booking
 */
export async function markRegistrationConverted(registrationId: string, bookingId: string): Promise<void> {
    const { error } = await supabase
        .from('registrations')
        .update({
            status: 'converted',
            converted_booking_id: bookingId,
            converted_at: new Date().toISOString()
        })
        .eq('id', registrationId);

    if (error) throw new Error(error.message);

    // Also log an event
    await supabase.from('registration_events').insert({
        registration_id: registrationId,
        event_type: 'converted_to_booking',
        metadata: { booking_id: bookingId }
    });
}
