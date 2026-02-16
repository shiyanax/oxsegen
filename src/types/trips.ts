
export type TripType = 'boat_dive' | 'shore_dive' | 'course_open_water' | 'course_confined' | 'snorkeling' | 'other';
export type TripStatus = 'planned' | 'ready' | 'in_progress' | 'completed' | 'cancelled';
export type TripFleetMode = 'boat' | 'none';
export type RosterStatus = 'booked' | 'checked_in' | 'no_show' | 'cancelled';
export type StaffRole = 'instructor' | 'divemaster' | 'captain' | 'crew' | 'photographer' | 'front_desk' | 'other';

export interface Trip {
    id: string;
    dive_center_id: string;
    session_id?: string;
    trip_type: TripType;
    title: string;
    starts_at: string;
    ends_at: string;
    fleet_mode: TripFleetMode;
    boat_id?: string;
    capacity_total: number;
    capacity_reserved: number;
    meeting_point?: string;
    pickup_time?: string;
    notes?: string;
    status: TripStatus;
    created_by?: string;
    created_at: string;
    updated_at: string;

    // Joins
    boat?: { name: string; capacity: number };
    dive_sites?: TripDiveSite[];
    roster_summary?: {
        total_customers: number;
        total_staff: number;
    };
}

export interface TripDiveSite {
    id: string;
    trip_id: string;
    dive_site_id: string;
    order_no: number;
    notes?: string;
    // Join
    dive_site?: { id: string; name: string; location: string };
}

export interface TripRosterCustomer {
    id: string;
    trip_id: string;
    customer_id: string;
    booking_id?: string;
    seat_qty: number;
    status: RosterStatus;
    special_notes?: string;
    buddy_group?: string;
    created_at: string;

    // Join
    customer?: {
        id: string;
        full_name: string;
        email: string;
        phone: string;
        emergency_contact_name?: string;
        emergency_contact_phone?: string;
        certifications?: any[]; // Simplified
        medical_status?: string;
    };
    booking?: { booking_no: string };
}

export interface TripRosterStaff {
    id: string;
    trip_id: string;
    staff_user_id: string;
    role: StaffRole;
    status: string;
    notes?: string;
    created_at: string;

    // Join
    profile?: {
        full_name: string;
        email: string;
    };
}

export interface TripManifest {
    id: string;
    trip_id: string;
    manifest_version: number;
    snapshot: any;
    created_by?: string;
    created_at: string;
}
