import { supabase } from '../supabase/client';
import type { SystemEvent, SystemEntityType } from '../../types/events';

export const eventsApi = {
    async list(filters: { entity_type?: SystemEntityType; entity_id?: string; limit?: number } = {}) {
        let query = supabase
            .from('system_events')
            .select(`
                *,
                user:created_by(id)
            `)
            .order('created_at', { ascending: false });

        if (filters.entity_type) {
            query = query.eq('entity_type', filters.entity_type);
        }

        if (filters.entity_id) {
            query = query.eq('entity_id', filters.entity_id);
        }

        if (filters.limit) {
            query = query.limit(filters.limit);
        }

        const { data, error } = await query;
        if (error) throw error;
        return data as SystemEvent[];
    },

    async log(params: {
        entity_type: SystemEntityType;
        entity_id: string;
        event_type: string;
        metadata?: any;
    }) {
        const { data, error } = await supabase.rpc('log_system_event', {
            p_entity_type: params.entity_type,
            p_entity_id: params.entity_id,
            p_event_type: params.event_type,
            p_metadata: params.metadata || {}
        });

        if (error) throw error;
        return data;
    },

    /**
     * Get timeline events for a customer (including their bookings, registrations, etc.)
     */
    async getCustomerTimeline(customerId: string) {
        // First, get all related IDs (bookings, registrations, invoices)
        const [bookings, registrations, invoices] = await Promise.all([
            supabase.from('bookings').select('id').eq('customer_id', customerId),
            supabase.from('registrations').select('id').eq('customer_id', customerId),
            supabase.from('invoices').select('id').eq('customer_id', customerId)
        ]);

        const entityIds = [
            customerId,
            ...(bookings.data?.map(b => b.id) || []),
            ...(registrations.data?.map(r => r.id) || []),
            ...(invoices.data?.map(i => i.id) || [])
        ];

        const { data, error } = await supabase
            .from('system_events')
            .select('*')
            .in('entity_id', entityIds)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data as SystemEvent[];
    }
};
