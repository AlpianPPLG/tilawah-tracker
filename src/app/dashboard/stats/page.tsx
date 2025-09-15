'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiCall } from '@/hooks/useApi';
import { QuoteCard } from '@/components/quotes/QuoteCard';
import { ExportCsvButton } from '@/components/export/ExportCsvButton';
import { UserStats } from '@/lib/types';
import { BarChart3, Flame, BookOpen, CalendarDays, Target } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import { format, subDays } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface OverviewDay { date: string; total: number; completed: number }
interface ByHabitItem { name: string; type: string; completed_count: number; total_count: number }

export default function StatsPage() {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [overview, setOverview] = useState<Record<string, OverviewDay>>({});
  const [weeklyByHabit, setWeeklyByHabit] = useState<ByHabitItem[]>([]);
  const [monthlyByHabit, setMonthlyByHabit] = useState<ByHabitItem[]>([]);
  const [goalsSummary, setGoalsSummary] = useState<any[]>([]);
  const [quranProgress, setQuranProgress] = useState<any>(null);
  const [range, setRange] = useState<'WEEK'|'MONTH'|'YEAR'>('WEEK');

  const loadStats = async () => {
    const res = await apiCall('/api/stats');
    const json = await res.json();
    if (json.success) setStats(json.data as UserStats);
  };

  const loadOverview = async () => {
    const monthKey = format(new Date(), 'yyyy-MM');
    const res = await apiCall(`/api/habits/overview?month=${monthKey}`);
    const json = await res.json();
    if (json.success) {
      const byDate: Record<string, OverviewDay> = {};
      (json.data as OverviewDay[]).forEach(d => { byDate[d.date] = d; });
      setOverview(byDate);
    }
  };

  const loadReports = async () => {
    if (range === 'WEEK') {
      const res = await apiCall('/api/reports/weekly');
      const json = await res.json();
      if (json.success) {
        setWeeklyByHabit(json.data.byHabit || []);
        setMonthlyByHabit([]);
      }
    } else if (range === 'MONTH') {
      const res = await apiCall('/api/reports/monthly');
      const json = await res.json();
      if (json.success) {
        setMonthlyByHabit(json.data.byHabit || []);
        setWeeklyByHabit([]);
      }
    } else {
      const res = await apiCall('/api/reports/yearly');
      const json = await res.json();
      if (json.success) {
        // reuse monthlyByHabit chart area to show yearly aggregation
        setMonthlyByHabit(json.data.byHabit || []);
        setWeeklyByHabit([]);
      }
    }
  };

  const loadGoalsSummary = async () => {
    const res = await apiCall(`/api/goals?summary=1&period=${range}`);
    const json = await res.json();
    if (json.success) setGoalsSummary(json.data || []);
  };

  const loadQuranProgress = async () => {
    const res = await apiCall('/api/quran/progress');
    const json = await res.json();
    if (json.success) setQuranProgress(json.data);
  };

  useEffect(() => {
    loadStats();
    loadOverview();
    loadReports();
    loadGoalsSummary();
    loadQuranProgress();
  }, [range]);

  const last7Days = useMemo(() => {
    const arr: { day: string; completion: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = subDays(new Date(), i);
      const key = format(d, 'yyyy-MM-dd');
      const info = overview[key];
      const completion = info && info.total > 0 ? Math.round((info.completed / info.total) * 100) : 0;
      arr.push({ day: format(d, 'MM/dd'), completion });
    }
    return arr;
  }, [overview]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Statistics</h1>
          <div className="flex items-center gap-2">
            <Select value={range} onValueChange={(v: 'WEEK'|'MONTH'|'YEAR') => setRange(v)}>
              <SelectTrigger className="w-[130px]"><SelectValue placeholder="Range" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="WEEK">Week</SelectItem>
                <SelectItem value="MONTH">Month</SelectItem>
                <SelectItem value="YEAR">Year</SelectItem>
              </SelectContent>
            </Select>
            <ExportCsvButton />
          </div>
        </div>
        <QuoteCard />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completion %</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.completion_percentage ?? 0}%</div>
              <p className="text-xs text-muted-foreground">Overall completion</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
              <Flame className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.current_streak ?? 0}</div>
              <p className="text-xs text-muted-foreground">days in a row</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Longest Streak</CardTitle>
              <CalendarDays className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.longest_streak ?? 0}</div>
              <p className="text-xs text-muted-foreground">best run</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Quran Pages</CardTitle>
              <BookOpen className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.total_quran_pages ?? 0}</div>
              <p className="text-xs text-muted-foreground">pages read total</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Quran Progress</CardTitle>
              <BookOpen className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{quranProgress?.completion_percentage ?? 0}%</div>
              <p className="text-xs text-muted-foreground">ETA based on avg: {quranProgress?.avg_pages_per_day ? Math.ceil((604 - (quranProgress.total_pages||0)) / Math.max(1, quranProgress.avg_pages_per_day)) + ' days' : '—'}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Goals ({range.toLowerCase()})</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {goalsSummary.length === 0 ? (
                <div className="text-sm text-muted-foreground">No goals yet.</div>
              ) : (
                <div className="space-y-2">
                  {goalsSummary.slice(0,3).map((g:any) => (
                    <div key={g.goal.id} className="text-sm flex items-center justify-between">
                      <span>{g.goal.goal_type === 'QURAN_PAGES' ? 'Quran Pages' : 'Habit Count'}</span>
                      <span>{g.progress_value}/{g.goal.target_value} ({g.percent}%)</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Last 7 Days Completion</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={last7Days}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                  <Tooltip formatter={(v: number) => `${v}%`} />
                  <Bar dataKey="completion" fill="#16a34a" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Weekly By Habit Completion</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyByHabit.map(i => ({ name: i.name, completed: i.completed_count }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" hide={false} interval={0} angle={-20} textAnchor="end" height={60} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="completed" fill="#0ea5e9" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Monthly By Habit Completion</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie dataKey="completed_count" data={monthlyByHabit} nameKey="name" outerRadius={90}>
                      {monthlyByHabit.map((e, idx) => (
                        <Cell key={idx} fill={["#16a34a","#0ea5e9","#f59e0b","#ef4444","#8b5cf6"][idx % 5]} />
                      ))}
                    </Pie>
                    <Legend />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
