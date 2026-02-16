import { supabase } from '../supabase/client';
import type { Booking, BookingItem, BookingPayment, BookingStatus, ScheduledSession } from '../../types/bookings';

export const bookingsApi = {
    async list(filters: { status?: BookingStatus; dateRange?: { start: string; end: string }; search?: string }) {
        let query = supabase
            .from('bookings')
            .select(`
                *,
                customer:customers(id, full_name, email, phone)
            `)
            .order('created_at', { ascending: false });

        if (filters.status) {
            query = query.eq('status', filters.status);
        }

        if (filters.dateRange) {
            query = query.gte('created_at', filters.dateRange.start).lte('created_at', filters.dateRange.end);
        }

        if (filters.search) {
            // This is a simple search, might need to be more complex if searching by customer name specifically
            query = query.or(`booking_no.ilike.%${filters.search}%`);
        }

        const { data, error } = await query;
        if (error) throw error;
        return data as Booking[];
    },

    async get(id: string) {
        const { data, error } = await supabase
            .from('bookings')
            .select(`
                *,
                customer:customers(id, full_name, email, phone),
                items:booking_items(*, session:scheduled_sessions(*)),
                payments:booking_payments(*),
                events:booking_status_events(*)
            `)
            .eq('id', id)
            .single();

        if (error) throw error;
        return data as (Booking & {
            items: BookingItem[];
            payments: BookingPayment[];
            events: any[]
        });
    },

    async create(booking: Partial<Booking>) {
        const { data, error } = await supabase
            .from('bookings')
            .insert(booking)
            .select()
            .single();

        if (error) throw error;
        return data as Booking;
    },

    async updateStatus(id: string, status: BookingStatus, reason?: string) {
        const { error } = await supabase
            .from('bookings')
            .update({ status, updated_at: new Date().toISOString() })
            .eq('id', id);

        if (error) throw error;
    },

    async addItemToSession(params: {
        booking_id: string;
        session_id: string;
        qty: number;
        title: string;
        unit_price: number;
        item_type: string;
        product_id?: string;
        meta?: any;
    }) {
        const { data, error } = await supabase.rpc('rpc_add_booking_item_to_session', {
            p_booking_id: params.booking_id,
            p_session_id: params.session_id,
            p_qty: params.qty,
            p_title: params.title,
            p_unit_price: params.unit_price,
            p_item_type: params.item_type,
            p_product_id: params.product_id,
            p_meta: params.meta || {}
        });

        if (error) throw error;
        return data;
    },

    async removeItem(itemId: string) {
        const { error } = await supabase.rpc('rpc_remove_booking_item_from_session', {
            p_item_id: itemId
        });
        if (error) throw error;
    },

    async addPayment(payment: Partial<BookingPayment>) {
        const { data, error } = await supabase
            .from('booking_payments')
            .insert(payment)
            .select()
            .single();

        if (error) throw error;
        return data as BookingPayment;
    },

    async listUnscheduledItems() {
        const { data, error } = await supabase
            .from('booking_items')
            .select('*, booking:bookings(customer:customers(full_name))')
            .is('assigned_trip_id', null)
            .in('item_type', ['dive', 'course'])
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    },

    async assignItemToTrip(itemId: string, tripId: string) {
        const { error } = await supabase
            .from('booking_items')
            .update({ assigned_trip_id: tripId })
            .eq('id', itemId);
        if (error) throw error;
    }
};

export const sessionsApi = {
    async list(filters?: { start?: string; end?: string; type?: string }) {
        let query = supabase.from('scheduled_sessions').select('*, vehicle:fleet(*)').order('starts_at', { ascending: true });

        if (filters?.start) query = query.gte('starts_at', filters.start);
        if (filters?.end) query = query.lte('starts_at', filters.end);
        if (filters?.type) query = query.eq('session_type', filters.type);

        const { data, error } = await query;
        if (error) throw error;
        return data as ScheduledSession[];
    },

    async create(session: Partial<ScheduledSession>) {
        const { data, error } = await supabase
            .from('scheduled_sessions')
            .insert(session)
            .select()
            .single();

        if (error) throw error;
        return data as ScheduledSession;
    }
};
