'use client';

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableCaption } from '@/components/ui/table';
import { MailPlus, Pencil, Trash2, Users } from 'lucide-react';
import { apiCall } from '@/hooks/useApi';
import { toast } from 'sonner';

interface Group { id: string; name: string; owner_user_id: string; my_role?: 'OWNER'|'ADMIN'|'MEMBER' }

export default function GroupsPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invitingId, setInvitingId] = useState<string | null>(null);
  const [membersOpen, setMembersOpen] = useState(false);
  const [members, setMembers] = useState<Array<{id:string;name:string;email:string;role:'OWNER'|'ADMIN'|'MEMBER'}>>([]);
  const [membersGroupId, setMembersGroupId] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await apiCall('/api/groups');
      const json = await res.json();
      if (json.success) setGroups(json.data as Group[]);
    } catch {
      toast.error('Failed to load groups');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const create = async () => {
    try {
      const res = await apiCall('/api/groups', { method: 'POST', body: JSON.stringify({ name, inviteEmail: inviteEmail || undefined }) });
      const json = await res.json();
      if (json.success) {
        toast.success('Group created');
        setOpen(false);
        setName('');
        setInviteEmail('');
        load();
      } else toast.error(json.error || 'Failed to create');
    } catch { toast.error('Failed to create'); }
  };

  const openEdit = (g: Group) => { setEditingId(g.id); setEditName(g.name); setEditOpen(true); };
  const saveEdit = async () => {
    if (!editingId) return;
    const res = await apiCall('/api/groups', { method: 'PUT', body: JSON.stringify({ id: editingId, name: editName }) });
    const json = await res.json();
    if (json.success) { toast.success('Group updated'); setEditOpen(false); setGroups(prev => prev.map(x => x.id === editingId ? { ...x, name: editName } : x)); }
    else toast.error(json.error || 'Failed to update');
  };

  const del = async (id: string) => {
    if (!confirm('Delete this group? This cannot be undone.')) return;
    const res = await apiCall('/api/groups', { method: 'DELETE', body: JSON.stringify({ id }) });
    const json = await res.json();
    if (json.success) { toast.success('Group deleted'); setGroups(prev => prev.filter(x => x.id !== id)); }
    else toast.error(json.error || 'Failed to delete');
  };

  const openInvite = (g: Group) => { setInvitingId(g.id); setInviteOpen(true); setInviteEmail(''); };
  const openMembers = async (g: Group) => {
    setMembersGroupId(g.id);
    setMembersOpen(true);
    try {
      const res = await apiCall(`/api/groups/${g.id}/members`);
      const json = await res.json();
      if (json.success) setMembers(json.data);
    } catch { toast.error('Failed to load members'); }
  };
  const [suggestions, setSuggestions] = useState<{id:string;name:string;email:string}[]>([]);
  const searchUsers = async (q: string) => {
    if (q.trim().length < 2) { setSuggestions([]); return; }
    const res = await apiCall(`/api/users/search?q=${encodeURIComponent(q)}`);
    const json = await res.json();
    if (json.success) setSuggestions(json.data);
  };
  const submitInvite = async () => {
    if (!invitingId) return;
    const res = await apiCall('/api/groups/invite', { method: 'POST', body: JSON.stringify({ groupId: invitingId, email: inviteEmail })});
    const json = await res.json();
    if (json.success) { toast.success('Member added'); setInviteOpen(false); setSuggestions([]); }
    else toast.error(json.error || 'Invite failed');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Groups</h1>
          <Button onClick={() => setOpen(true)}>New Group</Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your Groups</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-sm text-muted-foreground">Loading...</div>
            ) : groups.length === 0 ? (
              <div className="text-sm text-muted-foreground">No groups yet.</div>
            ) : (
              <Table className="overflow-x-auto">
                <TableCaption>Group List</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {groups.map(g => (
                    <TableRow key={g.id}>
                      <TableCell>{g.name}</TableCell>
                      <TableCell>{g.owner_user_id}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button size="sm" variant="outline" onClick={() => openMembers(g)}><Users className="h-4 w-4 mr-1"/>Members</Button>
                        {(g.my_role === 'OWNER' || g.my_role === 'ADMIN') && (
                          <>
                            <Button size="sm" variant="outline" onClick={() => openInvite(g)}><MailPlus className="h-4 w-4 mr-1"/>Invite</Button>
                            <Button size="sm" variant="outline" onClick={() => openEdit(g)}><Pencil className="h-4 w-4 mr-1"/>Edit</Button>
                          </>
                        )}
                        {g.my_role === 'OWNER' && (
                          <Button size="sm" variant="destructive" onClick={() => del(g.id)}><Trash2 className="h-4 w-4 mr-1"/>Delete</Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Group</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Group Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Invite by Email (optional)</Label>
              <Input value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="email@example.com" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={create}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Group Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Group</DialogTitle></DialogHeader>
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={editName} onChange={(e)=>setEditName(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={()=>setEditOpen(false)}>Cancel</Button>
            <Button onClick={saveEdit}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Invite Dialog */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Invite Member</DialogTitle></DialogHeader>
          <div className="space-y-2 relative">
            <Label>Email</Label>
            <Input value={inviteEmail} onChange={async (e)=>{ setInviteEmail(e.target.value); await searchUsers(e.target.value); }} placeholder="email@example.com" />
            {suggestions.length > 0 && (
              <div className="absolute z-10 mt-1 w-full rounded border bg-white shadow">
                {suggestions.map((s) => (
                  <div key={s.id} className="px-3 py-2 text-sm hover:bg-gray-50 cursor-pointer" onClick={() => { setInviteEmail(s.email); setSuggestions([]); }}>
                    <div className="font-medium">{s.email}</div>
                    <div className="text-xs text-muted-foreground">{s.name}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={()=>setInviteOpen(false)}>Cancel</Button>
            <Button onClick={submitInvite}>Invite</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Members Dialog */}
      <Dialog open={membersOpen} onOpenChange={setMembersOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Group Members</DialogTitle></DialogHeader>
          <div className="space-y-2">
            {members.length === 0 ? (
              <div className="text-sm text-muted-foreground">No members</div>
            ) : (
              <div className="divide-y border rounded">
                {members.map(m => (
                  <div key={m.id} className="flex items-center justify-between px-3 py-2">
                    <div>
                      <div className="text-sm font-medium">{m.name || m.email}</div>
                      <div className="text-xs text-muted-foreground">{m.email}</div>
                    </div>
                    <div className="text-xs mr-2">{m.role}</div>
                    <div>
                      {groups.find(g=>g.id===membersGroupId)?.my_role === 'OWNER' && m.role !== 'OWNER' && (
                        <Button size="sm" variant="destructive" onClick={async ()=>{
                          const res = await apiCall(`/api/groups/${membersGroupId}/members`, { method: 'DELETE', body: JSON.stringify({ userId: m.id }) });
                          const json = await res.json();
                          if (json.success) { setMembers(prev => prev.filter(x => x.id !== m.id)); toast.success('Member removed'); }
                          else toast.error(json.error || 'Failed to remove');
                        }}>Remove</Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
