// =====================================================
// PHASE 2: SETUP TYPES
// =====================================================

export interface DiveCenterSettings {
    dive_center_id: string
    currency_code: string
    tax_mode: 'none' | 'vat' | 'gst' | 'sales_tax'
    tax_percent: number
    units_depth: 'm' | 'ft'
    units_pressure: 'bar' | 'psi'
    units_temperature: 'c' | 'f'
    timezone: string
    locale: string
    created_at?: string
    updated_at?: string
}

export interface DiveCenterProfile {
    dive_center_id: string
    legal_name?: string
    display_name?: string
    email?: string
    phone?: string
    website?: string
    address?: string
    island?: string
    atoll?: string
    country?: string
    logo_path?: string
    created_at?: string
    updated_at?: string
}

export interface BookingRules {
    dive_center_id: string
    cutoff_hours: number
    deposit_mode: 'none' | 'percent' | 'fixed'
    deposit_value: number
    cancellation_policy?: string
    no_show_fee_mode: 'none' | 'percent' | 'fixed'
    no_show_fee_value: number
    created_at?: string
    updated_at?: string
}

export interface OperationDefaults {
    dive_center_id: string
    default_transport_capacity: number
    guide_to_diver_ratio: number
    instructor_to_student_ratio: number
    max_depth_limit_m: number
    created_at?: string
    updated_at?: string
}

export interface Vehicle {
    id: string
    dive_center_id: string
    name: string
    type: 'boat' | 'van' | 'bus' | 'car' | 'truck' | 'other'
    registration_no?: string
    capacity: number
    active: boolean
    notes?: string
    created_at?: string
    updated_at?: string
}

export interface DiveSite {
    id: string
    dive_center_id: string
    name: string
    island?: string
    atoll?: string
    latitude?: number
    longitude?: number
    difficulty: 'beginner' | 'intermediate' | 'advanced'
    max_depth_m?: number
    current_level?: 'low' | 'medium' | 'high'
    notes?: string
    active: boolean
    created_at?: string
    updated_at?: string
}

export interface TripTemplate {
    id: string
    dive_center_id: string
    name: string
    start_time?: string
    end_time?: string
    default_capacity?: number
    default_vehicle_id?: string
    default_sites?: string[]
    requires_transport: boolean
    notes?: string
    active: boolean
    created_at?: string
    updated_at?: string
}

export interface Product {
    id: string
    dive_center_id: string
    type: 'dive' | 'course' | 'rental' | 'retail' | 'room'
    name: string
    description?: string
    sku?: string
    duration_minutes?: number
    capacity?: number
    price: number
    tax_behavior: 'default' | 'tax_exempt'
    active: boolean
    image_path?: string
    created_at?: string
    updated_at?: string
}

export interface OnboardingState {
    dive_center_id: string
    business_info_done: boolean
    settings_done: boolean
    booking_rules_done: boolean
    defaults_done: boolean
    fleet_done: boolean
    sites_done: boolean
    templates_done: boolean
    products_done: boolean
    completed_at?: string
    updated_at?: string
}

export interface SettingsBundle {
    settings: DiveCenterSettings
    profile: DiveCenterProfile
    booking_rules: BookingRules
    operation_defaults: OperationDefaults
    onboarding_state: OnboardingState
}

// Form types (without IDs for creation)
export type CreateVehicleInput = Omit<Vehicle, 'id' | 'dive_center_id' | 'created_at' | 'updated_at'>
export type UpdateVehicleInput = Partial<CreateVehicleInput>

export type CreateDiveSiteInput = Omit<DiveSite, 'id' | 'dive_center_id' | 'created_at' | 'updated_at'>
export type UpdateDiveSiteInput = Partial<CreateDiveSiteInput>

export type CreateTripTemplateInput = Omit<TripTemplate, 'id' | 'dive_center_id' | 'created_at' | 'updated_at'>
export type UpdateTripTemplateInput = Partial<CreateTripTemplateInput>

export type CreateProductInput = Omit<Product, 'id' | 'dive_center_id' | 'created_at' | 'updated_at'>
export type UpdateProductInput = Partial<CreateProductInput>

export type UpdateDiveCenterProfileInput = Partial<Omit<DiveCenterProfile, 'dive_center_id' | 'created_at' | 'updated_at'>>
export type UpdateDiveCenterSettingsInput = Partial<Omit<DiveCenterSettings, 'dive_center_id' | 'created_at' | 'updated_at'>>
export type UpdateBookingRulesInput = Partial<Omit<BookingRules, 'dive_center_id' | 'created_at' | 'updated_at'>>
export type UpdateOperationDefaultsInput = Partial<Omit<OperationDefaults, 'dive_center_id' | 'created_at' | 'updated_at'>>
export type UpdateOnboardingStateInput = Partial<Omit<OnboardingState, 'dive_center_id' | 'updated_at'>>
