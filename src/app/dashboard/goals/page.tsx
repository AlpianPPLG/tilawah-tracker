'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiCall } from '@/hooks/useApi';
import { Goal, Habit } from '@/lib/types';
import { format, startOfWeek, endOfWeek } from 'date-fns';
import { toast } from 'sonner';

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [goalType, setGoalType] = useState<'QURAN_PAGES'|'HABIT_COUNT'>('QURAN_PAGES');
  const [period, setPeriod] = useState<'WEEK'|'MONTH'>('MONTH');
  const [targetValue, setTargetValue] = useState<number>(100);
  const [habitId, setHabitId] = useState<string | undefined>(undefined);

  const now = new Date();
  const startDate = useMemo(() => period === 'WEEK' ? startOfWeek(now, { weekStartsOn: 1 }) : new Date(now.getFullYear(), now.getMonth(), 1), [period, now]);
  const endDate = useMemo(() => period === 'WEEK' ? endOfWeek(now, { weekStartsOn: 1 }) : new Date(now.getFullYear(), now.getMonth() + 1, 0), [period, now]);

  const loadData = async () => {
    try {
      const [gRes, hRes] = await Promise.all([
        apiCall('/api/goals'),
        apiCall('/api/habits'),
      ]);
      const g = await gRes.json();
      const h = await hRes.json();
      if (g.success) setGoals(g.data as Goal[]);
      if (h.success) setHabits(h.data as Habit[]);
    } catch {
      toast.error('Failed to load goals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const create = async () => {
    try {
      // Validation: QURAN_PAGES must pick a Quran habit
      if (goalType === 'QURAN_PAGES') {
        const h = habits.find(h => h.id === habitId);
        if (!h || h.type !== 'QURAN') {
          toast.error('Please choose a Quran habit for Quran Pages goal');
          return;
        }
      }

      const payload = {
        goal_type: goalType,
        habit_id: habitId || null,
        target_value: targetValue,
        period,
        start_date: format(startDate, 'yyyy-MM-dd'),
        end_date: format(endDate, 'yyyy-MM-dd'),
      };
      const res = await apiCall('/api/goals', { method: 'POST', body: JSON.stringify(payload) });
      const json = await res.json();
      if (json.success) {
        toast.success('Goal created');
        setOpen(false);
        setGoalType('QURAN_PAGES');
        setPeriod('MONTH');
        setTargetValue(100);
        setHabitId(undefined);
        loadData();
      } else toast.error(json.error || 'Failed to create goal');
    } catch {
      toast.error('Failed to create goal');
    }
  };

  const remove = async (id: string) => {
    const res = await apiCall('/api/goals', { method: 'DELETE', body: JSON.stringify({ id }) });
    const json = await res.json();
    if (json.success) {
      setGoals((prev) => prev.filter((g) => g.id !== id));
      toast.success('Goal deleted');
    } else toast.error(json.error || 'Failed to delete');
  };

  return (
    <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Goals</h1>
            <Button onClick={() => setOpen(true)}>Add Goal</Button>
          </div>
  
          <Card>
            <CardHeader>
              <CardTitle>Your Goals</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-sm text-muted-foreground">Loading...</div>
              ) : goals.length === 0 ? (
                <div className="text-sm text-muted-foreground">No goals yet.</div>
              ) : (
                <Table className="overflow-x-auto">
                  <TableCaption>Configured goals</TableCaption>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Period</TableHead>
                      <TableHead>Target</TableHead>
                      <TableHead>Range</TableHead>
                      <TableHead>Habit</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {goals.map((g) => (
                      <TableRow key={g.id}>
                        <TableCell>{g.goal_type === 'QURAN_PAGES' ? 'Quran Pages' : 'Habit Count'}</TableCell>
                        <TableCell>{g.period}</TableCell>
                        <TableCell>{g.target_value}</TableCell>
                        <TableCell>{g.start_date} → {g.end_date}</TableCell>
                        <TableCell>{g.habit_id ? (habits.find(h => h.id === g.habit_id)?.name || '-') : '-'}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="destructive" size="sm" onClick={() => remove(g.id)}>Delete</Button>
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
            <DialogTitle>New Goal</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Goal Type</Label>
                <Select value={goalType} onValueChange={(v: 'QURAN_PAGES'|'HABIT_COUNT') => setGoalType(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="QURAN_PAGES">Quran Pages</SelectItem>
                    <SelectItem value="HABIT_COUNT">Habit Count</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Period</Label>
                <Select value={period} onValueChange={(v: 'WEEK'|'MONTH') => setPeriod(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="WEEK">WEEK</SelectItem>
                    <SelectItem value="MONTH">MONTH</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Habit {goalType === 'QURAN_PAGES' && <span className="text-xs text-muted-foreground">(must be Quran)</span>}</Label>
              <Select value={habitId} onValueChange={(v: string) => setHabitId(v)}>
                <SelectTrigger>
                  <SelectValue placeholder={goalType === 'QURAN_PAGES' ? 'Select Quran habit' : 'Select habit'} />
                </SelectTrigger>
                <SelectContent>
                  {(goalType === 'QURAN_PAGES' ? habits.filter(h => h.type === 'QURAN') : habits).map(h => (
                    <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Target Value</Label>
              <Input type="number" value={targetValue} onChange={(e) => setTargetValue(parseInt(e.target.value || '0', 10))} />
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
              <div>Range: {format(startDate, 'yyyy-MM-dd')} → {format(endDate, 'yyyy-MM-dd')}</div>
              <div>{goalType === 'QURAN_PAGES' ? 'Tip: link to your Quran habit so completion records pages properly.' : 'Counting completions of the selected habit in the period.'}</div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={create}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
