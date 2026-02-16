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

        const { slug, token } = await req.json()

        if (!slug || !token) {
            return new Response(
                JSON.stringify({ ok: false, error: 'Missing slug or token' }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
            )
        }

        // 1. Hash the token
        const { data: hashedToken, error: hashError } = await supabaseClient.rpc('hash_registration_token', {
            raw_token: token
        })

        if (hashError) throw hashError

        // 2. Validate the link
        const { data: validationResults, error: validationError } = await supabaseClient.rpc('validate_registration_link', {
            p_slug: slug,
            p_token_hash: hashedToken
        })

        if (validationError) throw validationError

        const result = validationResults[0]

        if (!result || !result.valid) {
            return new Response(
                JSON.stringify({ ok: false, error: 'Invalid or expired registration link' }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403 }
            )
        }

        return new Response(
            JSON.stringify({
                ok: true,
                center: {
                    id: result.dive_center_id,
                    name: result.center_name,
                    // You could fetch logo/email here if needed
                },
                constraints: {
                    expires_at: result.expires_at,
                    max_uses: result.max_uses,
                    uses_count: result.uses_count
                }
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
        )

    } catch (error) {
        return new Response(
            JSON.stringify({ ok: false, error: error.message }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
        )
    }
})
