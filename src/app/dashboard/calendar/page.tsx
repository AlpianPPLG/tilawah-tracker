'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar as RDP } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { apiCall } from '@/hooks/useApi';

interface OverviewDay {
  date: string;
  total: number;
  completed: number;
}

export default function CalendarPage() {
  const [month, setMonth] = useState<Date>(new Date());
  const [overview, setOverview] = useState<Record<string, OverviewDay>>({});
  const [selected, setSelected] = useState<Date | undefined>(new Date());

  const monthKey = useMemo(() => format(month, 'yyyy-MM'), [month]);

  const loadOverview = async () => {
    const res = await apiCall(`/api/habits/overview?month=${monthKey}`);
    const json = await res.json();
    if (json.success) {
      const byDate: Record<string, OverviewDay> = {};
      (json.data as OverviewDay[]).forEach((d) => (byDate[d.date] = d));
      setOverview(byDate);
    }
  };

  useEffect(() => {
    loadOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthKey]);

  // Build DayPicker modifiers from overview
  const completedDays = useMemo(() =>
    Object.values(overview)
      .filter(d => d.completed >= d.total && d.total > 0)
      .map(d => new Date(d.date))
  , [overview]);

  const partialDays = useMemo(() =>
    Object.values(overview)
      .filter(d => d.completed > 0 && d.completed < d.total)
      .map(d => new Date(d.date))
  , [overview]);

  const noneDays = useMemo(() =>
    Object.values(overview)
      .filter(d => d.completed === 0 && d.total > 0)
      .map(d => new Date(d.date))
  , [overview]);

  const selectedInfo = useMemo(() => {
    if (!selected) return null;
    const key = format(selected, 'yyyy-MM-dd');
    return overview[key] || null;
  }, [selected, overview]);

  return (
    <DashboardLayout>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Calendar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center">
              <RDP
                mode="single"
                selected={selected}
                onSelect={setSelected}
                month={month}
                onMonthChange={setMonth}
                showOutsideDays
                components={{}}
                classNames={{
                  day: 'relative rounded-md border transition-colors',
                }}
                modifiers={{
                  completed: completedDays,
                  partial: partialDays,
                  none: noneDays,
                }}
                modifiersClassNames={{
                  completed: 'bg-green-50 text-green-700 border-green-200',
                  partial: 'bg-yellow-50 text-yellow-700 border-yellow-200',
                  none: 'bg-red-50 text-red-700 border-red-200',
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Day Details</CardTitle>
          </CardHeader>
          <CardContent>
            {selected ? (
              <div className="space-y-2">
                <div className="text-lg font-semibold">{format(selected, 'EEEE, MMMM d, yyyy')}</div>
                {selectedInfo ? (
                  <>
                    <div className="text-sm text-muted-foreground">Summary</div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">Completed {selectedInfo.completed}</Badge>
                      <Badge variant="outline">Total {selectedInfo.total}</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground mt-2">Status color legend:</div>
                    <div className="flex gap-2 text-xs">
                      <span className="px-2 py-1 rounded border bg-green-50 text-green-700 border-green-200">All completed</span>
                      <span className="px-2 py-1 rounded border bg-yellow-50 text-yellow-700 border-yellow-200">Partial</span>
                      <span className="px-2 py-1 rounded border bg-red-50 text-red-700 border-red-200">None</span>
                    </div>
                  </>
                ) : (
                  <div className="text-sm text-muted-foreground">No activity on this day.</div>
                )}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
