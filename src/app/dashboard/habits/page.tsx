'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Habit } from '@/lib/types';
import { apiCall } from '@/hooks/useApi';
import { HabitFormDialog, HabitFormValues } from '@/components/habits/HabitFormDialog';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [openForm, setOpenForm] = useState(false);
  const [editHabit, setEditHabit] = useState<Habit | null>(null);

  const loadHabits = async () => {
    try {
      const res = await apiCall('/api/habits');
      const json = await res.json();
      if (json.success) setHabits(json.data as Habit[]);
      else toast.error(json.error || 'Failed to load habits');
    } catch (e) {
      toast.error('Failed to load habits');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHabits();
  }, []);

  const handleCreate = async (values: HabitFormValues) => {
    try {
      const res = await apiCall('/api/habits', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (json.success) {
        toast.success('Habit created');
        setOpenForm(false);
        await loadHabits();
      } else toast.error(json.error || 'Failed to create habit');
    } catch (e) {
      toast.error('Failed to create habit');
    }
  };

  const handleUpdate = async (values: HabitFormValues) => {
    try {
      const res = await apiCall('/api/habits', {
        method: 'PUT',
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (json.success) {
        toast.success('Habit updated');
        setEditHabit(null);
        setOpenForm(false);
        await loadHabits();
      } else toast.error(json.error || 'Failed to update habit');
    } catch (e) {
      toast.error('Failed to update habit');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await apiCall('/api/habits', {
        method: 'DELETE',
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success('Habit deleted');
        setHabits((prev) => prev.filter((h) => h.id !== id));
      } else toast.error(json.error || 'Failed to delete habit');
    } catch (e) {
      toast.error('Failed to delete habit');
    }
  };

  const openCreate = () => {
    setEditHabit(null);
    setOpenForm(true);
  };

  const defaultValues = useMemo(() => {
    if (!editHabit) return undefined;
    return {
      id: editHabit.id,
      name: editHabit.name,
      description: editHabit.description ?? '',
      type: editHabit.type,
    } as HabitFormValues;
  }, [editHabit]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">My Habits</h1>
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4 mr-2" /> Add Habit
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Habits List</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="py-16 text-center text-gray-500">Loading...</div>
            ) : habits.length === 0 ? (
              <div className="py-16 text-center text-gray-500">No habits yet. Click "Add Habit" to create one.</div>
            ) : (
              <Table className="overflow-x-auto">
                <TableCaption>Configured habits</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {habits.map((h) => (
                    <TableRow key={h.id}>
                      <TableCell className="font-medium">{h.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{h.type}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{h.description || '-'}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button variant="outline" size="sm" onClick={() => { setEditHabit(h); setOpenForm(true); }}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(h.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <HabitFormDialog
        open={openForm}
        onOpenChange={setOpenForm}
        onSubmit={(vals) => (vals.id ? handleUpdate(vals) : handleCreate(vals))}
        defaultValues={defaultValues}
      />
    </DashboardLayout>
  );
}
