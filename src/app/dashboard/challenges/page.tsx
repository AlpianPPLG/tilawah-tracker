'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiCall } from '@/hooks/useApi';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface Challenge { id: string; group_id: string; name: string; description?: string; start_date: string; end_date: string }
interface Group { id: string; name: string; my_role?: 'OWNER'|'ADMIN'|'MEMBER' }

export default function ChallengesPage() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const [groupId, setGroupId] = useState<string>('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState<string>(format(new Date(Date.now() + 7*86400000), 'yyyy-MM-dd'));

  const load = async () => {
    try {
      const [cRes, gRes] = await Promise.all([
        apiCall('/api/challenges'),
        apiCall('/api/groups'),
      ]);
      const c = await cRes.json(); const g = await gRes.json();
      if (c.success) setChallenges(c.data);
      if (g.success) setGroups(g.data);
    } catch { toast.error('Failed to load challenges'); } finally { setLoading(false); }
  };

  useEffect(()=>{ load(); },[]);

  const myOwnerGroups = useMemo(()=> groups.filter(g => g.my_role === 'OWNER' || g.my_role === 'ADMIN'), [groups]);

  const create = async () => {
    try {
      if (!groupId) { toast.error('Select a group'); return; }
      const res = await apiCall('/api/challenges', { method: 'POST', body: JSON.stringify({ group_id: groupId, name, description, start_date: startDate, end_date: endDate })});
      const json = await res.json();
      if (json.success) {
        toast.success('Challenge created');
        setOpen(false);
        setName(''); setDescription(''); setGroupId('');
        load();
      } else toast.error(json.error || 'Failed to create');
    } catch { toast.error('Failed to create'); }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Challenges</h1>
          <Button onClick={() => setOpen(true)} disabled={myOwnerGroups.length===0}>New Challenge</Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your Group Challenges</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-sm text-muted-foreground">Loading...</div>
            ) : challenges.length===0 ? (
              <div className="text-sm text-muted-foreground">No challenges yet.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {challenges.map(c => (
                  <Card key={c.id}>
                    <CardHeader>
                      <CardTitle className="text-base">{c.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="text-sm text-muted-foreground">{c.description || '—'}</div>
                      <div className="text-xs">{c.start_date} → {c.end_date}</div>
                      <div className="flex gap-2">
                        <Button asChild size="sm" variant="outline"><a href={`/dashboard/challenges/${c.id}`}>View</a></Button>
                        <Button size="sm" onClick={async()=>{ const res = await apiCall(`/api/challenges/${c.id}/join`, { method:'POST' }); const j = await res.json(); if (j.success) toast.success('Joined'); else toast.error(j.error || 'Failed'); }}>Join</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Challenge</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Group</Label>
              <Select value={groupId} onValueChange={(v)=>setGroupId(v)}>
                <SelectTrigger><SelectValue placeholder={myOwnerGroups.length? 'Select group' : 'No group you manage'} /></SelectTrigger>
                <SelectContent>
                  {myOwnerGroups.map(g => (<SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={name} onChange={(e)=>setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input value={description} onChange={(e)=>setDescription(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input type="date" value={startDate} onChange={(e)=>setStartDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input type="date" value={endDate} onChange={(e)=>setEndDate(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={()=>setOpen(false)}>Cancel</Button>
            <Button onClick={create} disabled={!groupId || !name}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
