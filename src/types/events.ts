export type SystemEntityType = 'customer' | 'registration' | 'booking' | 'trip' | 'invoice' | 'gear' | 'checkin' | 'maintenance' | 'payment';

export type SystemEventType =
    | 'registration_submitted'
    | 'registration_converted'
    | 'booking_created'
    | 'booking_confirmed'
    | 'booking_assigned_to_trip'
    | 'trip_created'
    | 'checkin_completed'
    | 'invoice_issued'
    | 'invoice_paid'
    | 'gear_assigned'
    | 'gear_returned'
    | string;

export interface SystemEvent {
    id: string;
    dive_center_id: string;
    entity_type: SystemEntityType;
    entity_id: string;
    event_type: SystemEventType;
    metadata: any;
    created_by: string | null;
    created_at: string;
    // Optional join data
    user?: {
        full_name: string;
    };
}
