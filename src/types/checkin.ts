export type CheckinStatus = 'open' | 'ready' | 'departed' | 'closed';
export type BlockSeverity = 'hard' | 'soft';
export type AssignmentType = 'tank' | 'rental_kit' | 'weights' | 'computer' | 'camera' | 'other';

export interface TripCheckin {
    id: string;
    dive_center_id: string;
    trip_id: string;
    status: CheckinStatus;
    opened_by?: string;
    opened_at: string;
    locked_by?: string;
    locked_at?: string;
    notes?: string;
    created_at: string;
}

export interface TripCheckinCustomer {
    id: string;
    dive_center_id: string;
    trip_id: string;
    customer_id: string;
    roster_customer_id?: string;

    // Checklist
    waiver_signed: boolean;
    medical_cleared: boolean;
    cert_verified: boolean;
    payment_verified: boolean;
    gear_assigned: boolean;
    tank_assigned: boolean;

    // Blocking
    blocked: boolean;
    block_reason?: string;
    block_severity: BlockSeverity;

    // Buddy
    buddy_group?: string;
    buddy_customer_id?: string;

    // Status
    checked_in: boolean;
    checked_in_at?: string;
    checked_in_by?: string;
    notes?: string;
    updated_at: string;

    // Joined Data (optional)
    customer?: {
        full_name: string;
        avatar_url?: string;
        customer_flags?: {
            medical_pending: boolean;
            cert_missing: boolean;
            needs_refresher: boolean;
        }[];
    };
    booking?: {
        payment_status: string;
        balance?: number;
    };
    buddy_customer?: {
        full_name: string;
    };
}

export interface TripCheckinAssignment {
    id: string;
    dive_center_id: string;
    trip_id: string;
    customer_id: string;
    assignment_type: AssignmentType;
    label: string;
    meta: Record<string, any>; // JSONB
    assigned_by?: string;
    assigned_at: string;
}

export interface TripCheckinEvent {
    id: string;
    dive_center_id: string;
    trip_id: string;
    customer_id?: string;
    event_type: string;
    metadata: Record<string, any>;
    created_by?: string;
    created_at: string;
}
