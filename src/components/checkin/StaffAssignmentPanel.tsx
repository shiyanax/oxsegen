
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase/client';
import { OceanButton, OceanBadge } from '../ocean';
import { Plus, X, User } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle } from '../ui/Dialog';

interface StaffAssignmentPanelProps {
    tripId: string;
    onUpdate: () => void;
}

export default function StaffAssignmentPanel({ tripId, onUpdate }: StaffAssignmentPanelProps) {
    const [staff, setStaff] = useState<any[]>([]);
    const [allStaff, setAllStaff] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [addModalOpen, setAddModalOpen] = useState(false);

    // Add staff form
    const [selectedStaffIds, setSelectedStaffIds] = useState<string[]>([]);
    const [selectedRole, setSelectedRole] = useState('divemaster');

    const loadStaff = async () => {
        setLoading(true);
        // Load assigned staff
        const { data: assigned } = await supabase
            .from('trip_roster_staff')
            .select('*, profile:profiles(full_name)') // Changed from staff_user to profile based on previous context
            .eq('trip_id', tripId);

        if (assigned) setStaff(assigned);

        // Load all available staff
        const { data: available } = await supabase
            .from('dive_center_staff')
            .select('*, profile:profiles(id, full_name)');

        if (available) setAllStaff(available);
        setLoading(false);
    };

    useEffect(() => {
        loadStaff();
    }, [tripId]);

    const handleAddStaff = async () => {
        if (selectedStaffIds.length === 0) return;

        const inserts = selectedStaffIds.map(id => ({
            trip_id: tripId,
            staff_user_id: id,
            role: selectedRole,
            status: 'confirmed'
        }));

        const { error } = await supabase.from('trip_roster_staff').insert(inserts);
        if (error) console.error(error);

        setAddModalOpen(false);
        setSelectedStaffIds([]);
        loadStaff();
        onUpdate();
    };

    const handleRemoveStaff = async (id: string) => {
        await supabase.from('trip_roster_staff').delete().eq('id', id);
        loadStaff();
        onUpdate();
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-white">Staff Assignment</h3>
                <OceanButton size="sm" onClick={() => setAddModalOpen(true)}>
                    <Plus className="size-4 mr-2" /> Assign Staff
                </OceanButton>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {staff.map((s) => (
                    <div key={s.id} className="flex items-center justify-between p-3 rounded-lg border border-white/10 bg-white/5">
                        <div className="flex items-center gap-3">
                            <div className="size-8 rounded-full bg-white/10 flex items-center justify-center">
                                <User className="size-4 text-white/70" />
                            </div>
                            <div>
                                <div className="font-medium text-white">{s.profile?.full_name || 'Unknown Staff'}</div>
                                <div className="text-xs text-white/50 uppercase">{s.role}</div>
                            </div>
                        </div>
                        <button onClick={() => handleRemoveStaff(s.id)} className="text-white/30 hover:text-white">
                            <X className="size-4" />
                        </button>
                    </div>
                ))}
                {staff.length === 0 && (
                    <div className="col-span-2 text-center py-6 text-white/30 border border-dashed border-white/10 rounded-lg">
                        No staff assigned yet.
                    </div>
                )}
            </div>

            {/* Add Staff Modal */}
            <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Assign Staff</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div>
                            <label className="text-sm font-medium mb-2 block">Role</label>
                            <select
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white"
                                value={selectedRole}
                                onChange={(e) => setSelectedRole(e.target.value)}
                            >
                                <option value="captain">Captain</option>
                                <option value="instructor">Instructor</option>
                                <option value="divemaster">Divemaster</option>
                                <option value="photographer">Photographer</option>
                                <option value="crew">Crew</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-medium mb-2 block">Select Staff</label>
                            <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                                {allStaff.map(s => {
                                    const isSelected = selectedStaffIds.includes(s.profile.id);
                                    // Check if already assigned
                                    const isAssigned = staff.some(assignment => assignment.staff_user_id === s.profile.id);
                                    if (isAssigned) return null;

                                    return (
                                        <div
                                            key={s.id}
                                            onClick={() => {
                                                if (isSelected) setSelectedStaffIds(prev => prev.filter(id => id !== s.profile.id));
                                                else setSelectedStaffIds(prev => [...prev, s.profile.id]);
                                            }}
                                            className={`flex items-center gap-2 p-2 rounded cursor-pointer ${isSelected ? 'bg-primary/20 border-primary/40' : 'bg-white/5 hover:bg-white/10'}`}
                                        >
                                            <div className={`size-4 rounded border ${isSelected ? 'bg-primary border-primary' : 'border-white/30'}`}></div>
                                            <span>{s.profile.full_name}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <OceanButton variant="secondary" onClick={() => setAddModalOpen(false)}>Cancel</OceanButton>
                        <OceanButton onClick={handleAddStaff} disabled={selectedStaffIds.length === 0}>Assign Selected</OceanButton>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
