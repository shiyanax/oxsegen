
import { supabase } from '../supabase/client';
import type {
    RentalItem, RentalAssignment, RentalDamageLog, RentalServiceLog, RetailProduct, RetailStockMovement,
    RentalStatus, RentalCategory, DamageType
} from '../../types/inventory';

// Helper to get current session user
const getContentUserId = async () => {
    const { data } = await supabase.auth.getUser();
    return data.user?.id;
};

export const inventoryApi = {
    // RENTALS
    async listRentals() {
        // RLS handles filtering by dive center
        const { data, error } = await supabase.from('rental_items').select('*').order('category');
        if (error) throw error;
        return data as RentalItem[];
    },

    async getRental(id: string) {
        const { data, error } = await supabase.from('rental_items').select('*').eq('id', id).single();
        if (error) throw error;
        return data as RentalItem;
    },

    async createRental(item: Partial<RentalItem>) {
        const { data, error } = await supabase.from('rental_items').insert(item).select().single();
        if (error) throw error;
        return data as RentalItem;
    },

    async updateRental(id: string, updates: Partial<RentalItem>) {
        const { data, error } = await supabase.from('rental_items').update(updates).eq('id', id).select().single();
        if (error) throw error;
        return data as RentalItem;
    },

    async deleteRental(id: string) {
        // Frontend should check assignments first, but Supabase will enforce FK restrict
        const { error } = await supabase.from('rental_items').delete().eq('id', id);
        if (error) throw error;
    },

    // ASSIGNMENTS
    async listAssignments(tripId?: string, customerId?: string) {
        let query = supabase.from('rental_assignments').select(`
            *,
            rental_item:rental_items(*),
            customer:customers(full_name),
            trip:trips(title, starts_at)
        `);

        if (tripId) query = query.eq('trip_id', tripId);
        if (customerId) query = query.eq('customer_id', customerId);

        const { data, error } = await query;
        if (error) throw error;
        return data as RentalAssignment[];
    },

    async assignItem(tripId: string, customerId: string, rentalItemId: string) {
        const userId = await getContentUserId();

        // Check availability first
        const { data: item } = await supabase.from('rental_items').select('status, next_service_due').eq('id', rentalItemId).single();
        if (!item) throw new Error("Item not found");

        if (item.status !== 'available') throw new Error(`Item is ${item.status}, cannot assign.`);
        if (item.next_service_due && new Date(item.next_service_due) < new Date()) {
            throw new Error("Item is overdue for service.");
        }

        const { data, error } = await supabase.from('rental_assignments').insert({
            trip_id: tripId,
            customer_id: customerId,
            rental_item_id: rentalItemId,
            assigned_by: userId,
            assigned_at: new Date().toISOString()
        }).select().single();

        if (error) throw error;

        // Trigger updates status to 'assigned'
        return data as RentalAssignment;
    },

    async returnItem(assignmentId: string, condition: 'good' | 'damaged' | 'lost', notes?: string) {
        const updates: any = {
            returned_at: new Date().toISOString(),
            returned_condition: condition,
            damage_notes: notes
        };

        const { error } = await supabase.from('rental_assignments').update(updates).eq('id', assignmentId);
        if (error) throw error;

        // If damaged/lost, we usually trigger damage log creation separately 
        // or frontend calls logDamage right after
    },

    // LOGS
    async logDamage(log: Partial<RentalDamageLog>) {
        const { error } = await supabase.from('rental_damage_logs').insert(log);
        if (error) throw error;
    },

    async listDamageLogs(rentalItemId?: string) {
        let query = supabase.from('rental_damage_logs').select('*').order('created_at', { ascending: false });
        if (rentalItemId) query = query.eq('rental_item_id', rentalItemId);
        const { data, error } = await query;
        if (error) throw error;
        return data as RentalDamageLog[];
    },

    async logService(log: Partial<RentalServiceLog>) {
        // Also update item
        const { error } = await supabase.from('rental_service_logs').insert(log);
        if (error) throw error;

        // Update item status/dates
        if (log.rental_item_id && log.service_date && log.next_due_date) {
            await this.updateRental(log.rental_item_id, {
                last_service_date: log.service_date,
                next_service_due: log.next_due_date,
                status: 'available' // Assuming service makes it available
            });
        }
    },

    async listServiceLogs(rentalItemId?: string) {
        let query = supabase.from('rental_service_logs').select('*').order('service_date', { ascending: false });
        if (rentalItemId) query = query.eq('rental_item_id', rentalItemId);
        const { data, error } = await query;
        if (error) throw error;
        return data as RentalServiceLog[];
    },

    // RETAIL
    async listProducts() {
        const { data, error } = await supabase.from('retail_products').select('*').order('name');
        if (error) throw error;
        return data as RetailProduct[];
    },

    async createProduct(prod: Partial<RetailProduct>) {
        const { data, error } = await supabase.from('retail_products').insert(prod).select().single();
        if (error) throw error;
        return data as RetailProduct;
    },

    async adjustStock(productId: string, quantity: number, type: 'in' | 'out' | 'adjustment' | 'sale', ref?: string) {
        // We insert a movement, trigger updates the stock
        const { data: prod } = await supabase.from('retail_products').select('dive_center_id').eq('id', productId).single();
        if (!prod) throw new Error("Product not found");

        const { error } = await supabase.from('retail_stock_movements').insert({
            product_id: productId,
            dive_center_id: prod.dive_center_id,
            movement_type: type,
            quantity: quantity,
            reference: ref
        });
        if (error) throw error;
    }
};
