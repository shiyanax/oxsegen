import { supabase } from '../supabase/client'
import type {
    Compressor, CreateCompressorInput, UpdateCompressorInput,
    CompressorRule, CreateCompressorRuleInput,
    CompressorLog, CreateCompressorLogInput,
    Cylinder, CreateCylinderInput, UpdateCylinderInput,
    FillLog, CreateFillLogInput,
    Boat, UpdateBoatHoursInput,
    BoatRule, CreateBoatRuleInput,
    BoatLog, CreateBoatLogInput,
    BoatFuelLog, CreateBoatFuelLogInput,
    MaintenanceDueItem
} from '../../types/machines'

// Helper to get current context
async function getContext() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data: membership } = await supabase
        .from('dive_center_members')
        .select('dive_center_id')
        .eq('user_id', user.id)
        .single()

    if (!membership) throw new Error('No dive center membership found')
    return { user, dive_center_id: membership.dive_center_id }
}

// ==========================================================
// MAINTENANCE DASHBOARD
// ==========================================================

export async function listMaintenanceDue(severityFilter?: string[]): Promise<MaintenanceDueItem[]> {
    const { dive_center_id } = await getContext()

    let query = supabase
        .from('view_maintenance_due')
        .select('*')
        .eq('dive_center_id', dive_center_id)

    if (severityFilter && severityFilter.length > 0) {
        query = query.in('severity', severityFilter)
    }

    const { data, error } = await query
    if (error) throw new Error(error.message)
    return data as MaintenanceDueItem[]
}

// ==========================================================
// COMPRESSORS
// ==========================================================

export async function listCompressors(): Promise<Compressor[]> {
    const { dive_center_id } = await getContext()
    const { data, error } = await supabase
        .from('compressors')
        .select('*')
        .eq('dive_center_id', dive_center_id)
        .order('name')

    if (error) throw new Error(error.message)
    return data as Compressor[]
}

export async function getCompressor(id: string): Promise<Compressor> {
    const { data, error } = await supabase
        .from('compressors')
        .select('*')
        .eq('id', id)
        .single()
    if (error) throw new Error(error.message)
    return data as Compressor
}

export async function createCompressor(input: CreateCompressorInput): Promise<Compressor> {
    const { dive_center_id } = await getContext()
    const { data, error } = await supabase
        .from('compressors')
        .insert({ ...input, dive_center_id })
        .select()
        .single()
    if (error) throw new Error(error.message)
    return data as Compressor
}

export async function updateCompressor(id: string, input: UpdateCompressorInput): Promise<Compressor> {
    const { data, error } = await supabase
        .from('compressors')
        .update(input)
        .eq('id', id)
        .select()
        .single()
    if (error) throw new Error(error.message)
    return data as Compressor
}

export async function addCompressorHours(id: string, delta: number): Promise<void> {
    // Read-modify-write pattern
    const comp = await getCompressor(id)
    const newHours = (comp.running_hours || 0) + delta
    await updateCompressor(id, { running_hours: newHours })
}

// Rules
export async function listCompressorRules(compressorId: string): Promise<CompressorRule[]> {
    const { data, error } = await supabase
        .from('compressor_maintenance_rules')
        .select('*')
        .eq('compressor_id', compressorId)
        .order('created_at', { ascending: false })
    if (error) throw new Error(error.message)
    return data as CompressorRule[]
}

export async function createCompressorRule(input: CreateCompressorRuleInput): Promise<CompressorRule> {
    const { dive_center_id } = await getContext()
    const { data, error } = await supabase
        .from('compressor_maintenance_rules')
        .insert({ ...input, dive_center_id })
        .select()
        .single()
    if (error) throw new Error(error.message)
    return data as CompressorRule
}

// Logs
export async function listCompressorLogs(compressorId: string): Promise<CompressorLog[]> {
    const { data, error } = await supabase
        .from('compressor_maintenance_logs')
        .select('*')
        .eq('compressor_id', compressorId)
        .order('performed_at', { ascending: false })
    if (error) throw new Error(error.message)
    return data as CompressorLog[]
}

export async function createCompressorLog(input: CreateCompressorLogInput): Promise<CompressorLog> {
    const { dive_center_id, user } = await getContext()
    const { data, error } = await supabase
        .from('compressor_maintenance_logs')
        .insert({
            ...input,
            dive_center_id,
            performed_by: user.id
        })
        .select()
        .single()
    if (error) throw new Error(error.message)
    return data as CompressorLog
}

// ==========================================================
// CYLINDERS
// ==========================================================

export async function listCylinders(): Promise<Cylinder[]> {
    const { dive_center_id } = await getContext()
    const { data, error } = await supabase
        .from('cylinders')
        .select('*')
        .eq('dive_center_id', dive_center_id)
        .order('serial_number')
    if (error) throw new Error(error.message)
    return data as Cylinder[]
}

export async function createCylinder(input: CreateCylinderInput): Promise<Cylinder> {
    const { dive_center_id } = await getContext()
    const { data, error } = await supabase
        .from('cylinders')
        .insert({ ...input, dive_center_id })
        .select()
        .single()
    if (error) throw new Error(error.message)
    return data as Cylinder
}

export async function updateCylinder(id: string, input: UpdateCylinderInput): Promise<Cylinder> {
    const { data, error } = await supabase
        .from('cylinders')
        .update(input)
        .eq('id', id)
        .select()
        .single()
    if (error) throw new Error(error.message)
    return data as Cylinder
}

export async function markCylinderVIP(id: string): Promise<void> {
    const today = new Date()
    const nextDue = new Date(today)
    nextDue.setDate(today.getDate() + 365) // +1 year

    await updateCylinder(id, {
        vip_last_date: today.toISOString(),
        vip_next_due: nextDue.toISOString(),
        status: 'in_service'
    })
}

export async function markCylinderHydro(id: string): Promise<void> {
    const today = new Date()
    const nextDue = new Date(today)
    nextDue.setDate(today.getDate() + (365 * 5)) // +5 years

    await updateCylinder(id, {
        hydro_last_date: today.toISOString(),
        hydro_next_due: nextDue.toISOString(),
        status: 'in_service'
    })
}

// ==========================================================
// FILLS
// ==========================================================

export async function listFillLogs(limit = 100): Promise<FillLog[]> {
    const { dive_center_id } = await getContext()
    const { data, error } = await supabase
        .from('fill_logs')
        .select('*')
        .eq('dive_center_id', dive_center_id)
        .order('filled_at', { ascending: false })
        .limit(limit)
    if (error) throw new Error(error.message)
    return data as FillLog[]
}

export async function createFillLog(input: CreateFillLogInput): Promise<FillLog> {
    const { dive_center_id, user } = await getContext()
    const { data, error } = await supabase
        .from('fill_logs')
        .insert({
            ...input,
            dive_center_id,
            performed_by: user.id
        })
        .select()
        .single()
    if (error) throw new Error(error.message)
    return data as FillLog
}

// ==========================================================
// BOATS
// ==========================================================

export async function listBoats(): Promise<Boat[]> {
    const { dive_center_id } = await getContext()
    const { data, error } = await supabase
        .from('fleet')
        .select('*')
        .eq('dive_center_id', dive_center_id)
        .eq('type', 'boat')
        .order('name')
    if (error) throw new Error(error.message)
    return data as Boat[]
}

export async function getBoat(id: string): Promise<Boat> {
    const { data, error } = await supabase
        .from('fleet')
        .select('*')
        .eq('id', id)
        .single()
    if (error) throw new Error(error.message)
    return data as Boat
}

export async function addBoatHours(id: string, delta: number): Promise<void> {
    const boat = await getBoat(id)
    const newHours = (boat.engine_hours || 0) + delta
    const { error } = await supabase
        .from('fleet')
        .update({ engine_hours: newHours })
        .eq('id', id)
    if (error) throw new Error(error.message)
}

// Boat Rules
export async function listBoatRules(boatId: string): Promise<BoatRule[]> {
    const { data, error } = await supabase
        .from('boat_maintenance_rules')
        .select('*')
        .eq('boat_id', boatId)
        .order('created_at', { ascending: false })
    if (error) throw new Error(error.message)
    return data as BoatRule[]
}

export async function createBoatRule(input: CreateBoatRuleInput): Promise<BoatRule> {
    const { dive_center_id } = await getContext()
    const { data, error } = await supabase
        .from('boat_maintenance_rules')
        .insert({ ...input, dive_center_id })
        .select()
        .single()
    if (error) throw new Error(error.message)
    return data as BoatRule
}

// Boat Logs
export async function listBoatLogs(boatId: string): Promise<BoatLog[]> {
    const { data, error } = await supabase
        .from('boat_maintenance_logs')
        .select('*')
        .eq('boat_id', boatId)
        .order('performed_at', { ascending: false })
    if (error) throw new Error(error.message)
    return data as BoatLog[]
}

export async function createBoatLog(input: CreateBoatLogInput): Promise<BoatLog> {
    const { dive_center_id, user } = await getContext()
    const { data, error } = await supabase
        .from('boat_maintenance_logs')
        .insert({
            ...input,
            dive_center_id,
            performed_by: user.id
        })
        .select()
        .single()
    if (error) throw new Error(error.message)
    return data as BoatLog
}

// Fuel Logs
export async function listBoatFuelLogs(boatId: string): Promise<BoatFuelLog[]> {
    const { data, error } = await supabase
        .from('boat_fuel_logs')
        .select('*')
        .eq('boat_id', boatId)
        .order('fueled_at', { ascending: false })
    if (error) throw new Error(error.message)
    return data as BoatFuelLog[]
}

export async function createBoatFuelLog(input: CreateBoatFuelLogInput): Promise<BoatFuelLog> {
    const { dive_center_id } = await getContext()
    const { data, error } = await supabase
        .from('boat_fuel_logs')
        .insert({ ...input, dive_center_id })
        .select()
        .single()
    if (error) throw new Error(error.message)
    return data as BoatFuelLog
}
