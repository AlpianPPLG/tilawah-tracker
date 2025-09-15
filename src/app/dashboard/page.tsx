'use client';

import React, { useState, useEffect } from 'react';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { HabitCard } from '@/components/habits/HabitCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Spinner as LoadingSpinner } from '@/components/ui/shadcn-io/spinner/index';
import { apiCall } from '@/hooks/useApi';
import { Habit, HabitWithStatus, Goal } from '@/lib/types';

import { format } from 'date-fns';
import { Calendar, Flame, TrendingUp, BookOpen, Pencil, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { QuranReadingForm } from '@/components/habits/QuranReadingForm';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

export default function DashboardPage() {
  const [todayHabits, setTodayHabits] = useState<HabitWithStatus[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [showQuranDialog, setShowQuranDialog] = useState(false);
  const [selectedQuranHabitId, setSelectedQuranHabitId] = useState<string | null>(null);
  // Edit goal dialog state (must be declared before any early return)
  const [editOpen, setEditOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [editTarget, setEditTarget] = useState<number>(0);
  const [editHabitId, setEditHabitId] = useState<string | undefined>(undefined);

  const today = format(new Date(), 'yyyy-MM-dd');

  // Fetch today's habits
  const fetchTodayHabits = async () => {
    try {
      const response = await apiCall(`/api/habits/daily?date=${today}`);
      const result = await response.json();
      
      if (result.success) {
        setTodayHabits(result.data);
      }
    } catch (error) {
      console.error('Error fetching habits:', error);
      toast.error('Failed to load habits');
    }
  };

  // Goal actions
  const handleGoalComplete = async (g: Goal) => {
    if (g.goal_type === 'HABIT_COUNT') {
      if (!g.habit_id) return toast.error('This goal is not linked to a habit');
      await handleStatusUpdate(g.habit_id, 'COMPLETED');
      await fetchGoalsAndHabits();
      return;
    }
    // Quran pages goal
    if (g.habit_id) {
      const habit = habits.find(h => h.id === g.habit_id);
      if (habit?.type === 'QURAN') {
        setSelectedQuranHabitId(g.habit_id);
        setShowQuranDialog(true);
      } else {
        toast.error('Linked habit is not a Quran type');
      }
    } else {
      toast.error('Please link a Quran habit to this goal');
    }
  };

  const handleGoalSkip = async (g: Goal) => {
    if (!g.habit_id) return toast.error('This goal is not linked to a habit');
    await handleStatusUpdate(g.habit_id, 'SKIPPED');
    await fetchGoalsAndHabits();
  };

  const handleQuranSubmitFromGoal = async (quranData: any) => {
    if (!selectedQuranHabitId) return;
    await handleStatusUpdate(selectedQuranHabitId, 'COMPLETED', quranData);
    setShowQuranDialog(false);
    setSelectedQuranHabitId(null);
    await fetchGoalsAndHabits();
  };

  const fetchGoalsAndHabits = async () => {
    try {
      const [gRes, hRes] = await Promise.all([
        apiCall('/api/goals'),
        apiCall('/api/habits'),
      ]);
      const g = await gRes.json();
      const h = await hRes.json();
      if (g.success) setGoals(g.data as Goal[]);
      if (h.success) setHabits(h.data as Habit[]);
    } catch (e) {
      console.error(e);
    }
  };

  // Fetch user stats
  const fetchStats = async () => {
    try {
      const response = await apiCall('/api/stats');
      const result = await response.json();
      
      if (result.success) {
        setStats(result.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodayHabits();
    fetchStats();
    fetchGoalsAndHabits();
  }, []);

  const handleStatusUpdate = async (habitId: string, status: 'COMPLETED' | 'SKIPPED', quranReading?: any) => {
    try {
      const response = await apiCall('/api/habits/daily', {
        method: 'POST',
        body: JSON.stringify({
          habitId,
          status,
          date: today,
          quranReading
        })
      });

      const result = await response.json();
      
      if (result.success) {
        await fetchTodayHabits(); // Refresh habits
        await fetchStats(); // Refresh stats
        
        const habitName = todayHabits.find(h => h.id === habitId)?.name;
        toast.success(`${habitName} marked as ${status.toLowerCase()}`);
      } else {
        toast.error('Failed to update habit');
      }
    } catch (error) {
      console.error('Error updating habit:', error);
      toast.error('Failed to update habit');
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  const completedToday = todayHabits.filter(h => h.status === 'COMPLETED').length;
  const totalHabits = todayHabits.length;
  const completionPercentage = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;


  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Dashboard
            </h1>
            <p className="text-gray-600 mt-1">
              {format(new Date(), 'EEEE, MMMM dd, yyyy')}
            </p>
          </div>
          <div className="mt-4 sm:mt-0">
            <Badge variant="outline" className="text-sm px-3 py-1">
              <Calendar className="h-4 w-4 mr-2" />
              Today
            </Badge>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Progress</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completionPercentage}%</div>
              <p className="text-xs text-muted-foreground">
                {completedToday} of {totalHabits} habits completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
              <Flame className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.current_streak || 0}</div>
              <p className="text-xs text-muted-foreground">
                days in a row
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Habits</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.total_habits || 0}</div>
              <p className="text-xs text-muted-foreground">
                habits being tracked
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Quran Pages</CardTitle>
              <BookOpen className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.total_quran_pages || 0}</div>
              <p className="text-xs text-muted-foreground">
                pages read total
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Today's Habits */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Today's Habits
          </h2>
          
          {todayHabits.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <BookOpen className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No habits yet</h3>
                <p className="text-gray-600 text-center">
                  Start by creating your first habit to begin tracking your Islamic daily practices.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {todayHabits.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  onStatusUpdate={handleStatusUpdate}
                />
              ))}
            </div>
          )}
        </div>

        {/* Current Goals */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Current Goals</h2>
          {goals.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-sm text-muted-foreground">No goals configured yet. Create some in Goals page.</CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {goals.map((g) => (
                <Card key={g.id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center justify-between">
                      <span>{g.goal_type === 'QURAN_PAGES' ? 'Quran Pages' : 'Habit Count'} ({g.period})</span>
                      <span className="text-sm text-muted-foreground">Target: {g.target_value}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="text-xs text-muted-foreground">{g.start_date} → {g.end_date}</div>
                    <div className="text-xs">Linked habit: <span className="text-muted-foreground">{g.habit_id ? (habits.find(h=>h.id===g.habit_id)?.name || '-') : '-'}</span></div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" onClick={() => handleGoalComplete(g)} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4"/>Complete</Button>
                      <Button size="sm" variant="secondary" onClick={() => handleGoalSkip(g)} className="flex items-center gap-2"><XCircle className="h-4 w-4"/>Skip</Button>
                      <Button size="sm" variant="outline" onClick={() => { setEditingGoal(g); setEditTarget(g.target_value); setEditHabitId(g.habit_id || undefined); setEditOpen(true); }} className="ml-auto flex items-center gap-2"><Pencil className="h-4 w-4"/>Edit</Button>
                      <Button size="sm" variant="destructive" onClick={async () => {
                        const res = await apiCall('/api/goals', { method: 'DELETE', body: JSON.stringify({ id: g.id })});
                        const json = await res.json();
                        if (json.success) { toast.success('Goal deleted'); setGoals(prev => prev.filter(x => x.id !== g.id)); }
                        else toast.error(json.error || 'Delete failed');
                      }} className="flex items-center gap-2"><Trash2 className="h-4 w-4"/>Delete</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Quran Reading Dialog from Goal */}
        <Dialog open={showQuranDialog} onOpenChange={setShowQuranDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Record Quran Reading</DialogTitle>
            </DialogHeader>
            <QuranReadingForm onSubmit={handleQuranSubmitFromGoal} onCancel={() => setShowQuranDialog(false)} />
          </DialogContent>
        </Dialog>

        {/* Edit Goal Dialog (simple target edit) */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Goal Target</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <label htmlFor="editTarget" className="text-sm">Target Value</label>
              <input id="editTarget" placeholder="Enter target value" type="number" className="border rounded px-3 py-2" value={editTarget} onChange={(e) => setEditTarget(parseInt(e.target.value || '0',10))} />
              {editingGoal && (
                <div className="space-y-2">
                  <Label>Linked Habit {editingGoal.goal_type === 'QURAN_PAGES' && <span className="text-xs text-muted-foreground">(must be Quran)</span>}</Label>
                  <Select value={editHabitId} onValueChange={(v:string)=>setEditHabitId(v)}>
                    <SelectTrigger>
                      <SelectValue placeholder={editingGoal.goal_type === 'QURAN_PAGES' ? 'Select Quran habit' : 'Select habit'} />
                    </SelectTrigger>
                    <SelectContent>
                      {(editingGoal.goal_type === 'QURAN_PAGES' ? habits.filter(h=>h.type==='QURAN') : habits).map(h => (
                        <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="text-xs text-muted-foreground">Only target value can be changed here. Use Goals page for advanced edits.</div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
                <Button onClick={async () => {
                  if (!editingGoal) return;
                  // Validation: Quran Pages must link Quran habit
                  if (editingGoal.goal_type === 'QURAN_PAGES') {
                    const h = habits.find(h=>h.id===editHabitId);
                    if (!h || h.type !== 'QURAN') { toast.error('Please choose a Quran habit'); return; }
                  }
                  const res = await apiCall('/api/goals', { method: 'PUT', body: JSON.stringify({ id: editingGoal.id, target_value: editTarget, habit_id: editHabitId || null })});
                  const json = await res.json();
                  if (json.success) {
                    toast.success('Goal updated');
                    setEditOpen(false);
                    setGoals(prev => prev.map(p => p.id === editingGoal.id ? { ...p, target_value: editTarget, habit_id: editHabitId } as Goal : p));
                  } else toast.error(json.error || 'Update failed');
                }}>Save</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}