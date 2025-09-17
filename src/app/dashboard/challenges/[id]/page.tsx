'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { apiCall } from '@/hooks/useApi';
import { toast } from 'sonner';

export default function ChallengeDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [leader, setLeader] = useState<any[]>([]);

  const load = async () => {
    try {
      const [dRes, lRes] = await Promise.all([
        apiCall(`/api/challenges/${id}`),
        apiCall(`/api/challenges/${id}/leaderboard`),
      ]);
      const d = await dRes.json(); const l = await lRes.json();
      if (d.success) setData(d.data);
      if (l.success) setLeader(l.data);
    } catch { toast.error('Failed to load'); } finally { setLoading(false); }
  };

  useEffect(()=>{ if (id) load(); },[id]);

  const join = async () => {
    const res = await apiCall(`/api/challenges/${id}/join`, { method: 'POST' });
    const json = await res.json();
    if (json.success) { toast.success('Joined'); load(); }
    else toast.error(json.error || 'Failed');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {loading ? (
          <div className="text-sm text-muted-foreground">Loading...</div>
        ) : !data ? (
          <div className="text-sm text-muted-foreground">Not found</div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">{data.challenge.name}</h1>
              {!data.joined && (
                <Button onClick={join}>Join</Button>
              )}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1 text-sm">
                <div>Group: {data.challenge.group_name}</div>
                <div>Schedule: {data.challenge.start_date} → {data.challenge.end_date}</div>
                <div>Description: {data.challenge.description || '—'}</div>
                <div>Participants: {data.participants}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Leaderboard</CardTitle>
              </CardHeader>
              <CardContent>
                {leader.length === 0 ? (
                  <div className="text-sm text-muted-foreground">No entries yet.</div>
                ) : (
                  <div className="space-y-2">
                    {leader.map((row:any, idx:number) => (
                      <div key={row.user_id} className="flex items-center justify-between border rounded px-3 py-2">
                        <div className="flex items-center gap-3">
                          <div className="w-6 text-right">{idx+1}.</div>
                          <div className="font-medium">{row.name}</div>
                        </div>
                        <div className="text-sm">Completed: {row.completed_count}</div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
