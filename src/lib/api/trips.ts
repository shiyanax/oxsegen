import { supabase } from '../supabase/client';
import type { Trip, TripDiveSite, TripRosterCustomer, TripRosterStaff, TripManifest } from '../../types/trips';

export const tripsApi = {
    async list(filters?: { start?: string; end?: string; fleet_mode?: string; staff_id?: string }) {
        let query = supabase
            .from('trips')
            .select(`
                *,
                fleet(*),
                trip_dive_sites(dive_sites(name)),
                trip_roster_customers(count),
                trip_roster_staff(count)
            `)
            .order('starts_at', { ascending: true });

        if (filters?.start) query = query.gte('starts_at', filters.start);
        if (filters?.end) query = query.lte('starts_at', filters.end);
        if (filters?.fleet_mode) query = query.eq('fleet_mode', filters.fleet_mode);

        const { data, error } = await query;
        if (error) throw error;

        // Map response to match Trip interface expected by UI
        return data.map((t: any) => ({
            ...t,
            boat: t.fleet,
            dive_sites: t.trip_dive_sites?.map((tds: any) => ({
                dive_site: tds.dive_sites
            })) || [],
            roster_summary: {
                total_customers: t.trip_roster_customers?.[0]?.count || 0,
                total_staff: t.trip_roster_staff?.[0]?.count || 0
            }
        })) as Trip[];
    },

    async get(id: string) {
        const { data, error } = await supabase
            .from('trips')
            .select(`
                *,
                fleet(*),
                trip_dive_sites(
                    *,
                    dive_sites(*)
                ),
                trip_roster_customers(
                    *,
                    customers:customer_id(*)
                ),
                trip_roster_staff(*),
                trip_manifests(id, created_at, manifest_version)
            `)
            .eq('id', id)
            .single();


        if (error) throw error;

        return {
            ...data,
            boat: data.fleet,
            dive_sites: data.trip_dive_sites?.map((tds: any) => ({
                ...tds,
                dive_site: tds.dive_sites
            })) || [],
            roster_customers: data.trip_roster_customers?.map((trc: any) => ({
                ...trc,
                customer: trc.customers
            })) || [],
            roster_staff: data.trip_roster_staff || [],
            manifests: data.trip_manifests || []
        } as unknown as (Trip & {
            roster_customers: TripRosterCustomer[],
            roster_staff: TripRosterStaff[],
            manifests: TripManifest[]
        });
    },

    async create(trip: Partial<Trip> & { dive_site_ids?: string[] }) {
        const { dive_site_ids, ...tripData } = trip;

        // 1. Create Trip
        const { data: newTrip, error } = await supabase
            .from('trips')
            .insert(tripData)
            .select()
            .single();

        if (error) throw error;

        // 2. Add Dive Sites
        if (dive_site_ids && dive_site_ids.length > 0) {
            const sites = dive_site_ids.map((dsId, idx) => ({
                dive_center_id: newTrip.dive_center_id,
                trip_id: newTrip.id,
                dive_site_id: dsId,
                order_no: idx + 1
            }));

            const { error: sitesError } = await supabase
                .from('trip_dive_sites')
                .insert(sites);

            if (sitesError) console.error('Error adding sites', sitesError);
        }

        return newTrip;
    },

    async update(id: string, updates: Partial<Trip>) {
        const { error } = await supabase.from('trips').update(updates).eq('id', id);
        if (error) throw error;
    },

    async delete(id: string) {
        const { error } = await supabase.from('trips').delete().eq('id', id);
        if (error) throw error;
    },

    // Roster - Customers
    async addCustomer(params: { trip_id: string; customer_id: string; seat_qty: number; notes?: string; booking_id?: string }) {
        const { data, error } = await supabase.rpc('rpc_add_customer_to_trip', {
            p_trip_id: params.trip_id,
            p_customer_id: params.customer_id,
            p_seat_qty: params.seat_qty,
            p_notes: params.notes,
            p_booking_id: params.booking_id
        });
        if (error) throw error;
        return data;
    },

    async removeCustomer(tripId: string, customerId: string) {
        const { data, error } = await supabase.rpc('rpc_remove_customer_from_trip', {
            p_trip_id: tripId,
            p_customer_id: customerId
        });
        if (error) throw error;
        return data;
    },

    async updateCustomerStatus(rosterId: string, status: string) {
        const { error } = await supabase
            .from('trip_roster_customers')
            .update({ status })
            .eq('id', rosterId);
        if (error) throw error;
    },

    // Roster - Staff
    async addStaff(params: { trip_id: string; staff_user_id: string; role: string; notes?: string }) {
        const { data, error } = await supabase.rpc('rpc_add_staff_to_trip', {
            p_trip_id: params.trip_id,
            p_staff_user_id: params.staff_user_id,
            p_role: params.role,
            p_notes: params.notes
        });
        if (error) throw error;
        return data;
    },

    async removeStaff(tripId: string, staffUserId: string, role: string) {
        const { data, error } = await supabase.rpc('rpc_remove_staff_from_trip', {
            p_trip_id: tripId,
            p_staff_user_id: staffUserId,
            p_role: role
        });
        if (error) throw error;
        return data;
    },

    // Manifests
    async generateManifest(tripId: string, snapshot: any) {
        const { data, error } = await supabase
            .from('trip_manifests')
            .insert({
                dive_center_id: snapshot.dive_center_id, // Ensure we pass this or let DB handle (but DB needs it in insert usually if not default from auth? no, RLS needs it)
                trip_id: tripId,
                snapshot,
                manifest_version: 1 // TODO: Increment logic if needed
            })
            .select()
            .single();
        if (error) throw error;
        return data;
    }
};
