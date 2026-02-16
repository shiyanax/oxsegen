
export type RentalCategory = 'bcd' | 'regulator' | 'wetsuit' | 'fins' | 'mask' | 'computer' | 'torch' | 'smb' | 'weight_belt' | 'tank' | 'other';
export type RentalCondition = 'new' | 'good' | 'fair' | 'poor';
export type RentalStatus = 'available' | 'assigned' | 'in_service' | 'retired' | 'lost';
export type ServiceType = 'routine' | 'repair' | 'inspection' | 'battery';
export type DamageType = 'minor' | 'major' | 'lost';
export type StockMovementType = 'in' | 'out' | 'adjustment' | 'sale';

export interface RentalItem {
    id: string;
    dive_center_id: string;
    category: RentalCategory;
    brand: string;
    model: string;
    serial_number: string;
    size?: string;
    color?: string;
    purchase_date?: string;
    purchase_cost?: number;
    condition: RentalCondition;
    status: RentalStatus;
    service_interval_days?: number;
    last_service_date?: string;
    next_service_due?: string;
    photo_urls?: string[];
    notes?: string;
    created_at: string;
    updated_at: string;
}

export interface RentalAssignment {
    id: string;
    dive_center_id: string;
    trip_id: string;
    customer_id: string;
    rental_item_id: string;
    assigned_at: string;
    assigned_by?: string;
    returned_at?: string;
    returned_condition?: 'good' | 'damaged' | 'lost';
    damage_notes?: string;
    damage_fee?: number;
    created_at: string;

    // Joined
    rental_item?: RentalItem;
    customer?: {
        full_name: string;
    };
    trip?: {
        title: string;
        starts_at: string;
    };
}

export interface RentalDamageLog {
    id: string;
    dive_center_id: string;
    rental_item_id: string;
    trip_id?: string;
    customer_id?: string;
    damage_type: DamageType;
    description: string;
    estimated_cost?: number;
    charged_to_customer: boolean;
    created_at: string;
}

export interface RentalServiceLog {
    id: string;
    dive_center_id: string;
    rental_item_id: string;
    service_type: string;
    service_vendor?: string;
    service_cost?: number;
    service_date: string;
    next_due_date?: string;
    notes?: string;
    created_at: string;
}

export interface RetailProduct {
    id: string;
    dive_center_id: string;
    sku: string;
    name: string;
    category: string;
    cost_price: number;
    sell_price: number;
    stock_quantity: number;
    reorder_threshold: number;
    supplier?: string;
    created_at: string;
}

export interface RetailStockMovement {
    id: string;
    dive_center_id: string;
    product_id: string;
    movement_type: StockMovementType;
    quantity: number;
    reference?: string;
    created_at: string;
}
