
export type AssetType = 'compressor' | 'boat' | 'cylinder_vip' | 'cylinder_hydro'
export type DueSeverity = 'overdue' | 'due_7_days' | 'due_soon' | 'ok'

export interface MaintenanceDueItem {
    dive_center_id: string
    asset_type: AssetType
    asset_id: string
    asset_name: string
    task_name: string
    rule_type: 'hours' | 'days'
    interval_value: number
    last_performed_date?: string
    last_performed_hours?: number
    current_hours?: number // running_hours or engine_hours
    due_date?: string
    due_at_hours?: number
    severity: DueSeverity
}

export interface Compressor {
    id: string
    dive_center_id: string
    compressor_type: 'air' | 'nitrox' | 'backup' | 'other'
    name: string
    brand?: string
    model?: string
    serial_number?: string
    install_date?: string
    location?: string
    running_hours: number
    status: 'active' | 'inactive' | 'out_of_service' | 'retired'
    notes?: string
    created_at: string
    updated_at: string
}

export type CreateCompressorInput = Omit<Compressor, 'id' | 'dive_center_id' | 'created_at' | 'updated_at'>
export type UpdateCompressorInput = Partial<CreateCompressorInput>

export interface CompressorRule {
    id: string
    dive_center_id: string
    compressor_id: string
    rule_type: 'hours' | 'days'
    interval_value: number
    task_name: string
    vendor?: string
    estimated_cost?: number
    active: boolean
    created_at: string
}

export type CreateCompressorRuleInput = Omit<CompressorRule, 'id' | 'dive_center_id' | 'created_at'>

export interface CompressorLog {
    id: string
    dive_center_id: string
    compressor_id: string
    rule_id?: string
    performed_at: string
    running_hours_at_service?: number
    task_name: string
    vendor?: string
    cost?: number
    notes?: string
    attachment_paths?: string[]
    performed_by?: string
    created_at: string
}

export type CreateCompressorLogInput = Omit<CompressorLog, 'id' | 'dive_center_id' | 'created_at'>

export interface Cylinder {
    id: string
    dive_center_id: string
    serial_number: string
    size_liters?: number
    material: 'aluminum' | 'steel' | 'other'
    valve_type: 'din' | 'yoke' | 'both'
    working_pressure_bar?: number
    gas_rating: 'air' | 'nitrox_compatible' | 'oxygen_clean'
    vip_last_date?: string
    vip_next_due?: string
    hydro_last_date?: string
    hydro_next_due?: string
    status: 'active' | 'out_for_test' | 'in_service' | 'retired' | 'lost'
    notes?: string
    created_at: string
    updated_at: string
}

export type CreateCylinderInput = Omit<Cylinder, 'id' | 'dive_center_id' | 'created_at' | 'updated_at'>
export type UpdateCylinderInput = Partial<CreateCylinderInput>

export interface FillLog {
    id: string
    dive_center_id: string
    filled_at: string
    fill_type: 'air' | 'nitrox'
    cylinder_id?: string
    cylinder_serial?: string
    start_pressure_bar?: number
    end_pressure_bar?: number
    liters_filled?: number
    nitrox_o2_percent?: number
    price?: number
    cost_estimate?: number
    performed_by?: string
    notes?: string
}

export type CreateFillLogInput = Omit<FillLog, 'id' | 'dive_center_id'>

// Maps to 'fleet' table, enforced type='boat'
export interface Boat {
    id: string
    dive_center_id: string
    name: string
    type: 'boat'
    registration_no?: string
    capacity: number
    engine_hours: number
    status: 'active' | 'inactive' | 'out_of_service' | 'retired'
    notes?: string
    created_at?: string
    updated_at?: string
}

export type UpdateBoatHoursInput = { engine_hours: number }

export interface BoatRule {
    id: string
    dive_center_id: string
    boat_id: string
    rule_type: 'hours' | 'days'
    interval_value: number
    task_name: string
    vendor?: string
    estimated_cost?: number
    active: boolean
    created_at: string
}

export type CreateBoatRuleInput = Omit<BoatRule, 'id' | 'dive_center_id' | 'created_at'>

export interface BoatLog {
    id: string
    dive_center_id: string
    boat_id: string
    rule_id?: string
    performed_at: string
    engine_hours_at_service?: number
    task_name: string
    vendor?: string
    cost?: number
    notes?: string
    attachment_paths?: string[]
    performed_by?: string
    created_at: string
}

export type CreateBoatLogInput = Omit<BoatLog, 'id' | 'dive_center_id' | 'created_at'>

export interface BoatFuelLog {
    id: string
    dive_center_id: string
    boat_id: string
    fueled_at: string
    liters: number
    cost?: number
    supplier?: string
    engine_hours_at_fuel?: number
    notes?: string
    created_at: string
}

export type CreateBoatFuelLogInput = Omit<BoatFuelLog, 'id' | 'dive_center_id' | 'created_at'>
