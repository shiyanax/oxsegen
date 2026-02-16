export type BookingStatus = 'inquiry' | 'reserved' | 'confirmed' | 'checked_in' | 'completed' | 'cancelled' | 'no_show';
export type SessionType = 'dive_trip' | 'course' | 'room_block' | 'other';
export type ItemType = 'dive' | 'course' | 'rental' | 'retail' | 'room' | 'addon' | 'fee';
export type PaymentMethod = 'cash' | 'card' | 'bank_transfer' | 'online_link' | 'other';

export interface ScheduledSession {
    id: string;
    dive_center_id: string;
    session_type: SessionType;
    title: string;
    starts_at: string;
    ends_at: string;
    capacity_total: number;
    capacity_reserved: number;
    location?: string;
    vehicle_id?: string;
    dive_site_id?: string;
    trip_template_id?: string;
    product_id?: string;
    fleet_mode: 'vehicle' | 'none';
    staff_count_expected: number;
    staff_notes?: string;
    status: 'scheduled' | 'cancelled' | 'completed';
    notes?: string;
    created_at: string;
    updated_at: string;
    vehicle?: { name: string; type: string };
}

export interface Booking {
    id: string;
    dive_center_id: string;
    customer_id: string;
    registration_id?: string;
    booking_no: string;
    status: BookingStatus;
    currency: string;
    subtotal: number;
    discount_total: number;
    tax_total: number;
    total: number;
    deposit_required: number;
    deposit_paid: number;
    balance_due: number;
    notes?: string;
    created_by?: string;
    created_at: string;
    updated_at: string;

    // Joined data
    customer?: {
        id: string;
        full_name: string;
        email?: string;
        phone?: string;
    };
}

export interface BookingItem {
    id: string;
    dive_center_id: string;
    booking_id: string;
    item_type: ItemType;
    product_id?: string;
    session_id?: string;
    title: string;
    qty: number;
    unit_price: number;
    line_total: number;
    meta: Record<string, any>;
    created_at: string;

    // Joined data
    session?: ScheduledSession;
}

export interface BookingPayment {
    id: string;
    dive_center_id: string;
    booking_id: string;
    amount: number;
    method: PaymentMethod;
    reference?: string;
    paid_at: string;
    recorded_by?: string;
    notes?: string;
    created_at: string;
}

export interface BookingStatusEvent {
    id: string;
    dive_center_id: string;
    booking_id: string;
    from_status?: string;
    to_status: string;
    changed_by?: string;
    reason?: string;
    created_at: string;
}
