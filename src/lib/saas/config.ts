import { User, Anchor, Ship, Home, LifeBuoy } from 'lucide-react';
import type { TenantType } from './types';

export interface RoleConfig {
    role: TenantType;
    label: string;
    icon: any;
    description: string;
}

export const ROLES_CONFIG: RoleConfig[] = [
    { role: 'diver', label: 'Diver', icon: User, description: 'Explorer Portal' },
    { role: 'dive_guide', label: 'Guide', icon: LifeBuoy, description: 'Instructor Portal' },
    { role: 'dive_center', label: 'Center', icon: Anchor, description: 'Center Dashboard' },
    { role: 'hotel', label: 'Resort', icon: Home, description: 'Property Portal' },
    { role: 'liveaboard', label: 'Vessel', icon: Ship, description: 'Vessel Dashboard' },
];

export const getRoleConfig = (role: string | undefined): RoleConfig => {
    return ROLES_CONFIG.find(c => c.role === role) || ROLES_CONFIG[0];
};
