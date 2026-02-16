
import { useState, useEffect } from 'react';
import { Plus, Trash2, User } from 'lucide-react';
import { OceanButton, OceanBadge } from '../ocean';
import { tripsApi } from '../../lib/api/trips';
import { supabase } from '../../lib/supabase/client';
import { toastError, toastSuccess } from '../../components/ui/Toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';

interface StaffRosterProps {
    tripId: string;
    roster: any[];
    onUpdate: () => void;
}

export default function StaffRoster({ tripId, roster, onUpdate }: StaffRosterProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [members, setMembers] = useState<any[]>([]);
    const [selectedMember, setSelectedMember] = useState('');
    const [role, setRole] = useState('instructor');
    const [notes, setNotes] = useState('');
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        const loadMembers = async () => {
            // Fetch members. Ideally we join with profiles, but here we might rely on public metadata or just role
            // Since we updated schema optionally, we check what we get
            const { data } = await supabase.from('dive_center_members').select('*').eq('active', true);
            setMembers(data || []);
        };
        loadMembers();
    }, []);

    const handleAdd = async () => {
        if (!selectedMember) return;
        try {
            setAdding(true);
            const member = members.find(m => m.user_id === selectedMember);

            await tripsApi.addStaff({
                trip_id: tripId,
                staff_user_id: selectedMember,
                role: role,
                notes: notes
            });
            toastSuccess('Staff added');
            setIsAddOpen(false);
            setNotes('');
            onUpdate();
        } catch (error) {
            toastError(error);
        } finally {
            setAdding(false);
        }
    };

    const handleRemove = async (staffId: string, role: string) => {
        if (!confirm('Remove staff member?')) return;
        try {
            await tripsApi.removeStaff(tripId, staffId, role);
            toastSuccess('Removed');
            onUpdate();
        } catch (error) {
            toastError(error);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">Crew & Staff ({roster.length})</h3>
                <OceanButton size="sm" icon={Plus} onClick={() => setIsAddOpen(true)}>Add Crew</OceanButton>
            </div>

            <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-white/5 text-white/40 uppercase text-xs font-bold tracking-wider">
                        <tr>
                            <th className="p-4">Staff Member</th>
                            <th className="p-4">Role</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Notes</th>
                            <th className="p-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {roster.map((r: any) => (
                            <tr key={r.id} className="hover:bg-white/5 transition-colors">
                                <td className="p-4 flex items-center gap-3">
                                    <div className="size-8 bg-white/10 rounded-full flex items-center justify-center">
                                        <User className="size-4 opacity-50" />
                                    </div>
                                    <div>
                                        {/* 
                                      In a real app with profiles, we'd show name. 
                                      Here we fallback to role or partial ID if name missing in join.
                                      For now, we might not have the name joined correctly if schema varies.
                                      We'll display Role/ID or 'Staff'.
                                    */}
                                        <div className="font-medium">
                                            {r.profile?.full_name || 'Staff Member'}
                                        </div>
                                        <div className="text-xs text-white/30 truncate max-w-[150px]">{r.staff_user_id}</div>
                                    </div>
                                </td>
                                <td className="p-4 capitalize">{r.role}</td>
                                <td className="p-4">
                                    <OceanBadge variant="secondary" size="sm">{r.status}</OceanBadge>
                                </td>
                                <td className="p-4 text-white/50">{r.notes || '-'}</td>
                                <td className="p-4 text-right">
                                    <button onClick={() => handleRemove(r.staff_user_id, r.role)} className="p-1.5 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors" title="Remove">
                                        <Trash2 className="size-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add Modal */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Assign Staff</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase text-white/40">Select Member</label>
                            <select
                                value={selectedMember}
                                onChange={e => setSelectedMember(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg h-10 px-4 text-sm focus:outline-none focus:border-primary/50 appearance-none bg-[#0b1221]"
                            >
                                <option value="">Select...</option>
                                {members.map(m => (
                                    <option key={m.user_id} value={m.user_id}>
                                        {m.role.toUpperCase()} (ID: {m.user_id.substr(0, 8)}...)
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase text-white/40">Role on Trip</label>
                            <select
                                value={role}
                                onChange={e => setRole(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg h-10 px-4 text-sm focus:outline-none focus:border-primary/50 appearance-none bg-[#0b1221]"
                            >
                                <option value="instructor">Instructor</option>
                                <option value="divemaster">Divemaster</option>
                                <option value="captain">Captain</option>
                                <option value="crew">Crew</option>
                                <option value="photographer">Photographer</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase text-white/40">Notes</label>
                            <input
                                value={notes}
                                onChange={e => setNotes(e.target.value)}
                                placeholder="Specific duties..."
                                className="w-full bg-white/5 border border-white/10 rounded-lg h-10 px-4 text-sm focus:outline-none focus:border-primary/50"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <OceanButton variant="secondary" onClick={() => setIsAddOpen(false)}>Cancel</OceanButton>
                        <OceanButton onClick={handleAdd} disabled={!selectedMember || adding}>Assign</OceanButton>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
