import { supabase } from '../supabase/client'
import type {
    DiveCenterSettings,
    DiveCenterProfile,
    BookingRules,
    OperationDefaults,
    OnboardingState,
    SettingsBundle,
    Vehicle,
    DiveSite,
    TripTemplate,
    Product,
    CreateVehicleInput,
    UpdateVehicleInput,
    CreateDiveSiteInput,
    UpdateDiveSiteInput,
    CreateTripTemplateInput,
    UpdateTripTemplateInput,
    CreateProductInput,
    UpdateProductInput,
    UpdateDiveCenterProfileInput,
    UpdateDiveCenterSettingsInput,
    UpdateBookingRulesInput,
    UpdateOperationDefaultsInput,
    UpdateOnboardingStateInput
} from '../../types/setup'

// =====================================================
// SETUP INITIALIZATION
// =====================================================

export async function ensureSetupDefaults(): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    // Get dive center ID from user's membership
    const { data: membership } = await supabase
        .from('dive_center_members')
        .select('dive_center_id')
        .eq('user_id', user.id)
        .eq('active', true)
        .single()

    if (!membership) throw new Error('No dive center membership found')

    const { error } = await supabase.rpc('ensure_phase2_defaults', {
        p_dive_center_id: membership.dive_center_id
    })

    if (error) throw new Error(error.message)
}

// =====================================================
// SETTINGS BUNDLE
// =====================================================

export async function getSettingsBundle(): Promise<SettingsBundle> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    // Get dive center ID from user's membership
    const { data: membership } = await supabase
        .from('dive_center_members')
        .select('dive_center_id')
        .eq('user_id', user.id)
        .single()

    if (!membership) throw new Error('No dive center membership found')

    const diveCenterId = membership.dive_center_id

    // Fetch all settings in parallel
    const [settingsRes, profileRes, rulesRes, defaultsRes, onboardingRes] = await Promise.all([
        supabase.from('dive_center_settings').select('*').eq('dive_center_id', diveCenterId).single(),
        supabase.from('dive_center_profile').select('*').eq('dive_center_id', diveCenterId).single(),
        supabase.from('booking_rules').select('*').eq('dive_center_id', diveCenterId).single(),
        supabase.from('operation_defaults').select('*').eq('dive_center_id', diveCenterId).single(),
        supabase.from('onboarding_state').select('*').eq('dive_center_id', diveCenterId).single()
    ])

    if (settingsRes.error) throw new Error(settingsRes.error.message)
    if (profileRes.error) throw new Error(profileRes.error.message)
    if (rulesRes.error) throw new Error(rulesRes.error.message)
    if (defaultsRes.error) throw new Error(defaultsRes.error.message)
    if (onboardingRes.error) throw new Error(onboardingRes.error.message)

    return {
        settings: settingsRes.data as DiveCenterSettings,
        profile: profileRes.data as DiveCenterProfile,
        booking_rules: rulesRes.data as BookingRules,
        operation_defaults: defaultsRes.data as OperationDefaults,
        onboarding_state: onboardingRes.data as OnboardingState
    }
}

// =====================================================
// PROFILE
// =====================================================

export async function upsertDiveCenterProfile(data: UpdateDiveCenterProfileInput): Promise<DiveCenterProfile> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data: membership } = await supabase
        .from('dive_center_members')
        .select('dive_center_id')
        .eq('user_id', user.id)
        .single()

    if (!membership) throw new Error('No dive center membership found')

    const { data: profile, error } = await supabase
        .from('dive_center_profile')
        .upsert({
            dive_center_id: membership.dive_center_id,
            ...data
        })
        .select()
        .single()

    if (error) throw new Error(error.message)
    return profile as DiveCenterProfile
}

// =====================================================
// SETTINGS
// =====================================================

export async function upsertDiveCenterSettings(data: UpdateDiveCenterSettingsInput): Promise<DiveCenterSettings> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data: membership } = await supabase
        .from('dive_center_members')
        .select('dive_center_id')
        .eq('user_id', user.id)
        .single()

    if (!membership) throw new Error('No dive center membership found')

    const { data: settings, error } = await supabase
        .from('dive_center_settings')
        .upsert({
            dive_center_id: membership.dive_center_id,
            ...data
        })
        .select()
        .single()

    if (error) throw new Error(error.message)
    return settings as DiveCenterSettings
}

// =====================================================
// BOOKING RULES
// =====================================================

export async function upsertBookingRules(data: UpdateBookingRulesInput): Promise<BookingRules> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data: membership } = await supabase
        .from('dive_center_members')
        .select('dive_center_id')
        .eq('user_id', user.id)
        .single()

    if (!membership) throw new Error('No dive center membership found')

    const { data: rules, error } = await supabase
        .from('booking_rules')
        .upsert({
            dive_center_id: membership.dive_center_id,
            ...data
        })
        .select()
        .single()

    if (error) throw new Error(error.message)
    return rules as BookingRules
}

// =====================================================
// OPERATION DEFAULTS
// =====================================================

export async function upsertOperationDefaults(data: UpdateOperationDefaultsInput): Promise<OperationDefaults> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data: membership } = await supabase
        .from('dive_center_members')
        .select('dive_center_id')
        .eq('user_id', user.id)
        .single()

    if (!membership) throw new Error('No dive center membership found')

    const { data: defaults, error } = await supabase
        .from('operation_defaults')
        .upsert({
            dive_center_id: membership.dive_center_id,
            ...data
        })
        .select()
        .single()

    if (error) throw new Error(error.message)
    return defaults as OperationDefaults
}

// =====================================================
// ONBOARDING STATE
// =====================================================

export async function updateOnboardingState(data: UpdateOnboardingStateInput): Promise<OnboardingState> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data: membership } = await supabase
        .from('dive_center_members')
        .select('dive_center_id')
        .eq('user_id', user.id)
        .single()

    if (!membership) throw new Error('No dive center membership found')

    const { data: state, error } = await supabase
        .from('onboarding_state')
        .upsert({
            dive_center_id: membership.dive_center_id,
            ...data
        })
        .select()
        .single()

    if (error) throw new Error(error.message)
    return state as OnboardingState
}

// =====================================================
// FLEET
// =====================================================

export async function listVehicles(): Promise<Vehicle[]> {
    const { data, error } = await supabase
        .from('fleet')
        .select('*')
        .order('name')

    if (error) throw new Error(error.message)
    return data as Vehicle[]
}

export async function getVehicle(id: string): Promise<Vehicle> {
    const { data, error } = await supabase
        .from('fleet')
        .select('*')
        .eq('id', id)
        .single()

    if (error) throw new Error(error.message)
    return data as Vehicle
}

export async function createVehicle(input: CreateVehicleInput): Promise<Vehicle> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data: membership } = await supabase
        .from('dive_center_members')
        .select('dive_center_id')
        .eq('user_id', user.id)
        .single()

    if (!membership) throw new Error('No dive center membership found')

    const { data, error } = await supabase
        .from('fleet')
        .insert({
            dive_center_id: membership.dive_center_id,
            ...input
        })
        .select()
        .single()

    if (error) throw new Error(error.message)
    return data as Vehicle
}

export async function updateVehicle(id: string, input: UpdateVehicleInput): Promise<Vehicle> {
    const { data, error } = await supabase
        .from('fleet')
        .update(input)
        .eq('id', id)
        .select()
        .single()

    if (error) throw new Error(error.message)
    return data as Vehicle
}

export async function deleteVehicle(id: string): Promise<void> {
    const { error } = await supabase
        .from('fleet')
        .delete()
        .eq('id', id)

    if (error) throw new Error(error.message)
}

// =====================================================
// DIVE SITES
// =====================================================

export async function listDiveSites(): Promise<DiveSite[]> {
    const { data, error } = await supabase
        .from('dive_sites')
        .select('*')
        .order('name')

    if (error) throw new Error(error.message)
    return data as DiveSite[]
}

export async function getDiveSite(id: string): Promise<DiveSite> {
    const { data, error } = await supabase
        .from('dive_sites')
        .select('*')
        .eq('id', id)
        .single()

    if (error) throw new Error(error.message)
    return data as DiveSite
}

export async function createDiveSite(input: CreateDiveSiteInput): Promise<DiveSite> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data: membership } = await supabase
        .from('dive_center_members')
        .select('dive_center_id')
        .eq('user_id', user.id)
        .single()

    if (!membership) throw new Error('No dive center membership found')

    const { data, error } = await supabase
        .from('dive_sites')
        .insert({
            dive_center_id: membership.dive_center_id,
            ...input
        })
        .select()
        .single()

    if (error) throw new Error(error.message)
    return data as DiveSite
}

export async function updateDiveSite(id: string, input: UpdateDiveSiteInput): Promise<DiveSite> {
    const { data, error } = await supabase
        .from('dive_sites')
        .update(input)
        .eq('id', id)
        .select()
        .single()

    if (error) throw new Error(error.message)
    return data as DiveSite
}

export async function deleteDiveSite(id: string): Promise<void> {
    const { error } = await supabase
        .from('dive_sites')
        .delete()
        .eq('id', id)

    if (error) throw new Error(error.message)
}

// =====================================================
// TRIP TEMPLATES
// =====================================================

export async function listTripTemplates(): Promise<TripTemplate[]> {
    const { data, error } = await supabase
        .from('trip_templates')
        .select('*')
        .order('name')

    if (error) throw new Error(error.message)
    return data as TripTemplate[]
}

export async function createTripTemplate(input: CreateTripTemplateInput): Promise<TripTemplate> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data: membership } = await supabase
        .from('dive_center_members')
        .select('dive_center_id')
        .eq('user_id', user.id)
        .single()

    if (!membership) throw new Error('No dive center membership found')

    const { data, error } = await supabase
        .from('trip_templates')
        .insert({
            dive_center_id: membership.dive_center_id,
            ...input
        })
        .select()
        .single()

    if (error) throw new Error(error.message)
    return data as TripTemplate
}

export async function updateTripTemplate(id: string, input: UpdateTripTemplateInput): Promise<TripTemplate> {
    const { data, error } = await supabase
        .from('trip_templates')
        .update(input)
        .eq('id', id)
        .select()
        .single()

    if (error) throw new Error(error.message)
    return data as TripTemplate
}

export async function deleteTripTemplate(id: string): Promise<void> {
    const { error } = await supabase
        .from('trip_templates')
        .delete()
        .eq('id', id)

    if (error) throw new Error(error.message)
}

// =====================================================
// PRODUCTS
// =====================================================

export async function listProducts(filterType?: Product['type']): Promise<Product[]> {
    let query = supabase
        .from('products')
        .select('*')
        .order('type')
        .order('name')

    if (filterType) {
        query = query.eq('type', filterType)
    }

    const { data, error } = await query


    if (error) throw new Error(error.message)
    return data as Product[]
}

export async function getProduct(id: string): Promise<Product> {
    const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single()

    if (error) throw new Error(error.message)
    return data as Product
}

export async function createProduct(input: CreateProductInput): Promise<Product> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data: membership } = await supabase
        .from('dive_center_members')
        .select('dive_center_id')
        .eq('user_id', user.id)
        .single()

    if (!membership) throw new Error('No dive center membership found')

    const { data, error } = await supabase
        .from('products')
        .insert({
            dive_center_id: membership.dive_center_id,
            ...input
        })
        .select()
        .single()

    if (error) throw new Error(error.message)
    return data as Product
}

export async function updateProduct(id: string, input: UpdateProductInput): Promise<Product> {
    const { data, error } = await supabase
        .from('products')
        .update(input)
        .eq('id', id)
        .select()
        .single()

    if (error) throw new Error(error.message)
    return data as Product
}

export async function deleteProduct(id: string): Promise<void> {
    const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id)

    if (error) throw new Error(error.message)
}

// =====================================================
// LOGO UPLOAD
// =====================================================

export async function uploadLogo(file: File): Promise<string> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data: membership } = await supabase
        .from('dive_center_members')
        .select('dive_center_id')
        .eq('user_id', user.id)
        .single()

    if (!membership) throw new Error('No dive center membership found')

    const fileExt = file.name.split('.').pop()
    const filePath = `${membership.dive_center_id}/logo.${fileExt}`

    const { error: uploadError } = await supabase.storage
        .from('dive-center-logos')
        .upload(filePath, file, { upsert: true })

    if (uploadError) throw new Error(uploadError.message)

    return filePath
}

export async function getLogoUrl(path: string): Promise<string> {
    const { data } = supabase.storage
        .from('dive-center-logos')
        .getPublicUrl(path)

    return data.publicUrl
}
