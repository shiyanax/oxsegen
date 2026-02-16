
import { supabase } from '../supabase/client';
import type {
    TripCheckin,
    TripCheckinCustomer,
    TripCheckinAssignment,
    CheckinStatus,
    BlockSeverity,
    AssignmentType
} from '../../types/checkin';

// Helper to get current session user
const getContentUserId = async () => {
    const { data } = await supabase.auth.getUser();
    return data.user?.id;
};

export const checkinApi = {
    async get(tripId: string) {
        const { data, error } = await supabase
            .from('trip_checkins')
            .select('*')
            .eq('trip_id', tripId)
            .limit(1)
            .maybeSingle();

        if (error) throw error;
        return data as TripCheckin;
    },

    async create(tripId: string) {
        // Fetch trip to get dive_center_id
        const { data: trip } = await supabase.from('trips').select('dive_center_id').eq('id', tripId).single();
        if (!trip) throw new Error("Trip not found");

        const userId = await getContentUserId();

        const { data, error } = await supabase
            .from('trip_checkins')
            .upsert({
                trip_id: tripId,
                dive_center_id: trip.dive_center_id,
                status: 'open',
                opened_by: userId || null,
                opened_at: new Date().toISOString()
            }, { onConflict: 'trip_id' })
            .select()
            .single();

        if (error) throw error;

        // Auto-sync roster immediately
        await this.syncRoster(tripId, trip.dive_center_id);

        return data as TripCheckin;
    },

    async syncRoster(tripId: string, diveCenterId: string) {
        // 1. Fetch current roster
        const { data: roster, error: rosterError } = await supabase
            .from('trip_roster_customers')
            .select('id, customer_id')
            .eq('trip_id', tripId);

        if (rosterError) throw rosterError;
        if (!roster || roster.length === 0) return;

        // 2. Fetch existing checkin rows to avoid duplicates (though UPSERT handles this)
        // We'll just use UPSERT with ignoreDuplicates on (trip_id, customer_id)

        const rows = roster.map(r => ({
            trip_id: tripId,
            dive_center_id: diveCenterId,
            customer_id: r.customer_id,
            roster_customer_id: r.id
        }));

        const { error } = await supabase
            .from('trip_checkin_customers')
            .upsert(rows, { onConflict: 'trip_id, customer_id', ignoreDuplicates: true });

        if (error) console.error("Error syncing roster", error);
    },

    async getCustomerCheckins(tripId: string): Promise<TripCheckinCustomer[]> {
        // We need joined customer data (flags) and checking logic
        // Also simpler to fetch roster first to get booking_id? 
        // Or join through roster_customer_id if we have it?
        // Actually, let's fetch checkin rows with customer data joined.

        const { data, error } = await supabase
            .from('trip_checkin_customers')
            .select(`
                *,
                customer:customers!customer_id(full_name),
                buddy:customers!buddy_customer_id(full_name)
            `)
            .eq('trip_id', tripId);

        if (error) throw error;

        // Transform to match interface
        return (data || []).map((row: any) => ({
            ...row,
            customer: {
                full_name: row.customer?.full_name
            },
            buddy_customer: row.buddy ? { full_name: row.buddy.full_name } : undefined
        })) as TripCheckinCustomer[];
    },

    async updateCustomerCheckin(id: string, updates: Partial<TripCheckinCustomer>) {
        const { error } = await supabase
            .from('trip_checkin_customers')
            .update(updates)
            .eq('id', id);

        if (error) throw error;

        // Log event? (Optional implementation detail)
    },

    async setCustomerBlock(id: string, blocked: boolean, severity: BlockSeverity = 'hard', reason?: string) {
        const updates = {
            blocked,
            block_severity: severity,
            block_reason: reason,
            // If blocking hard, ensure checked_in is false
            ...(blocked && severity === 'hard' ? { checked_in: false, checked_in_at: null, checked_in_by: null } : {})
        };

        await this.updateCustomerCheckin(id, updates);
    },

    async setBuddy(id: string, group?: string | null, buddyCustomerId?: string | null) {
        await this.updateCustomerCheckin(id, {
            buddy_group: group || null,
            buddy_customer_id: buddyCustomerId || null
        });
    },

    async markCheckedIn(id: string, checkedIn: boolean) {
        const userId = await getContentUserId();

        if (checkedIn) {
            // Validate first? The UI should handle it, but double check.
            const { data: row } = await supabase.from('trip_checkin_customers').select('*').eq('id', id).single();
            if (row) {
                if (row.blocked && row.block_severity === 'hard') {
                    throw new Error("Cannot check in: Customer is blocked.");
                }
                const missing = [];
                if (!row.waiver_signed) missing.push("waiver");
                if (!row.medical_cleared) missing.push("medical");
                if (!row.cert_verified) missing.push("cert");
                if (!row.payment_verified) missing.push("payment");
                if (!row.gear_assigned) missing.push("gear");
                if (!row.tank_assigned) missing.push("tank");

                if (missing.length > 0) {
                    throw new Error(`Cannot check in: Missing ${missing.join(', ')}`);
                }
            }
        }

        const updates = {
            checked_in: checkedIn,
            checked_in_at: checkedIn ? new Date().toISOString() : null,
            checked_in_by: checkedIn ? userId : null
        };

        await this.updateCustomerCheckin(id, updates);
    },

    // Assignments
    async listAssignments(tripId: string) {
        const { data, error } = await supabase
            .from('trip_checkin_assignments')
            .select('*')
            .eq('trip_id', tripId);

        if (error) throw error;
        return data as TripCheckinAssignment[];
    },

    async addAssignment(
        tripId: string,
        customerId: string,
        assignmentType: AssignmentType,
        label: string,
        meta: any = {}
    ) {
        // Need dive_center_id. Fetch from checkin customer or trip.
        // Let's assume passed correctly or fetch.
        // Easiest is to fetch trip or rely on getting it from context.
        // Optimization: fetch simple.
        const { data: trip } = await supabase.from('trips').select('dive_center_id').eq('id', tripId).single();
        if (!trip) throw new Error("Trip not found");

        const userId = await getContentUserId();

        const { error } = await supabase.from('trip_checkin_assignments').insert({
            trip_id: tripId,
            dive_center_id: trip.dive_center_id,
            customer_id: customerId,
            assignment_type: assignmentType,
            label,
            meta,
            assigned_by: userId,
            assigned_at: new Date().toISOString()
        });

        if (error) throw error;

        // Auto-update flags on customer row
        const flagUpdate: any = {};
        if (assignmentType === 'tank') flagUpdate.tank_assigned = true;
        if (assignmentType === 'rental_kit') flagUpdate.gear_assigned = true;

        if (Object.keys(flagUpdate).length > 0) {
            // Find the checkin row for this customer/trip
            const { data: row } = await supabase
                .from('trip_checkin_customers')
                .select('id')
                .eq('trip_id', tripId)
                .eq('customer_id', customerId)
                .single();

            if (row) {
                await this.updateCustomerCheckin(row.id, flagUpdate);
            }
        }
    },

    async removeAssignment(assignmentId: string) {
        // We might want to uncheck flags if no assignments left? 
        // That's complex logic. Simple: just remove.
        const { error } = await supabase.from('trip_checkin_assignments').delete().eq('id', assignmentId);
        if (error) throw error;
    },

    // Status
    async updateStatus(tripId: string, status: CheckinStatus) {
        const updates: any = { status };
        const userId = await getContentUserId();

        if (status === 'closed') {
            updates.locked_at = new Date().toISOString();
            updates.locked_by = userId;
        }

        const { error } = await supabase.from('trip_checkins').update(updates).eq('trip_id', tripId);
        if (error) throw error;
    }
};
