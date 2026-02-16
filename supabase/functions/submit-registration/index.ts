import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        const { slug, token, payload } = await req.json()

        if (!slug || !token || !payload) {
            return new Response(
                JSON.stringify({ success: false, error: 'Missing required fields' }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
            )
        }

        // 1. Hash and Validate Token
        const { data: hashedToken, error: hashError } = await supabaseClient.rpc('hash_registration_token', {
            raw_token: token
        })
        if (hashError) throw hashError

        const { data: validationResults, error: validationError } = await supabaseClient.rpc('validate_registration_link', {
            p_slug: slug,
            p_token_hash: hashedToken
        })
        if (validationError) throw validationError

        const validation = validationResults[0]
        if (!validation || !validation.valid) {
            return new Response(
                JSON.stringify({ success: false, error: 'Invalid or expired registration link' }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403 }
            )
        }

        const diveCenterId = validation.dive_center_id

        // 2. Atomic Increment Usage
        await supabaseClient.rpc('increment_link_usage', { p_link_id: validation.link_id })

        // 3. Customer Matching/Creation in CRM
        let customerId = null
        let matchedExisting = false

        // Try to find existing customer by email or phone
        if (payload.email || payload.phone) {
            let query = supabaseClient
                .from('customers')
                .select('id')
                .eq('dive_center_id', diveCenterId)

            if (payload.email) query = query.eq('email', payload.email)
            else if (payload.phone) query = query.eq('phone', payload.phone)

            const { data: existingCustomers } = await query
            if (existingCustomers && existingCustomers.length > 0) {
                customerId = existingCustomers[0].id
                matchedExisting = true
            }
        }

        // If no match, create new customer
        if (!customerId) {
            const { data: newCustomer, error: createError } = await supabaseClient
                .from('customers')
                .insert({
                    dive_center_id: diveCenterId,
                    full_name: payload.full_name,
                    email: payload.email,
                    phone: payload.phone,
                    date_of_birth: payload.date_of_birth,
                    nationality: payload.nationality,
                    address: payload.address,
                    emergency_contact_name: payload.emergency_contact_name,
                    emergency_contact_phone: payload.emergency_contact_phone,
                })
                .select()
                .single()

            if (createError) throw createError
            customerId = newCustomer.id

            // Initialize Flags
            await supabaseClient.from('customer_flags').insert({
                customer_id: customerId,
                medical_pending: payload.medical_heart_condition || payload.medical_respiratory_condition || payload.medical_diabetes || payload.medical_requires_doctor,
                cert_missing: !payload.certification_level,
                needs_refresher: false // Logic can be more complex here
            })
        }

        // 4. Create Registration
        const { data: registration, error: regError } = await supabaseClient
            .from('registrations')
            .insert({
                dive_center_id: diveCenterId,
                source: 'online',
                status: 'submitted',
                full_name: payload.full_name,
                email: payload.email,
                phone: payload.phone,
                date_of_birth: payload.date_of_birth,
                arrival_date: payload.arrival_date,
                departure_date: payload.departure_date,
                nationality: payload.nationality,
                emergency_contact_name: payload.emergency_contact_name,
                emergency_contact_phone: payload.emergency_contact_phone,
                certification_level: payload.certification_level,
                cert_agency: payload.cert_agency,
                last_dive_date: payload.last_dive_date,
                nitrox_certified: payload.nitrox_certified,
                medical_questions: {
                    heart: payload.medical_heart_condition,
                    respiratory: payload.medical_respiratory_condition,
                    ear: payload.medical_ear_problems,
                    diabetes: payload.medical_diabetes,
                    epilepsy: payload.medical_epilepsy,
                    meds: payload.medical_medications,
                    other: payload.medical_other,
                    details: payload.medical_details
                },
                medical_requires_doctor: payload.medical_requires_doctor || false,
                marketing_consent: payload.marketing_consent || false,
                created_customer_id: customerId
            })
            .select()
            .single()

        if (regError) throw regError

        // 5. Audit Event
        await supabaseClient.from('registration_events').insert({
            dive_center_id: diveCenterId,
            registration_id: registration.id,
            event_type: matchedExisting ? 'customer_matched' : 'customer_created',
            metadata: { customer_id: customerId }
        })

        // 6. Emails (Simulated notification logs for Phase 4)
        console.log(`[Phase 4 Email Simulation] Confirmation sent to ${payload.email}`)
        console.log(`[Phase 4 Email Simulation] Staff notification sent for ${payload.full_name}`)

        return new Response(
            JSON.stringify({
                success: true,
                registration_id: registration.id,
                customer_id: customerId,
                matched_existing_customer: matchedExisting
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
        )

    } catch (error) {
        console.error(error)
        return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
        )
    }
})
