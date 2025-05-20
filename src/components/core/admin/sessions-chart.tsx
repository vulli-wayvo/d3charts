'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { UserSessions } from '@/lib/common/ds/types/core/UserSessions';
import type { DBRow } from '@/lib/core/common/ds/types/filter';
import { endOfDay, format, isWithinInterval, parseISO, startOfDay } from 'date-fns';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface SessionsChartProps {
  sessions: readonly DBRow<UserSessions>[];
}

export default function SessionsChart({ sessions }: SessionsChartProps) {
  const [chartType, setChartType] = useState<'daily' | 'status' | 'browser'>('daily');

  const getSessionStatus = (session: DBRow<UserSessions>) => {
    const now = new Date();
    const expiresAt = parseISO(session.expiresAt);

    if (session.signedOutAt) {
      return 'signed-out';
    } else if (now > expiresAt) {
      return 'expired';
    } else {
      return 'active';
    }
  };

  const getBrowserInfo = (userAgent: string) => {
    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    return 'Other';
  };

  // Prepare data for daily sessions chart
  const getDailySessionsData = () => {
    const dateMap = new Map();

    // Get the last 7 days
    const today = new Date();
    const dates = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(today.getDate() - i);
      return date;
    }).reverse();

    // Initialize the map with dates
    dates.forEach((date) => {
      const dateStr = format(date, 'MMM dd');
      dateMap.set(dateStr, { date: dateStr, sessions: 0 });
    });

    // Count sessions per day
    sessions.forEach((session) => {
      const signedInDate = parseISO(session.signedInAt);

      dates.forEach((date) => {
        if (
          isWithinInterval(signedInDate, {
            start: startOfDay(date),
            end: endOfDay(date),
          })
        ) {
          const dateStr = format(date, 'MMM dd');
          const current = dateMap.get(dateStr);
          dateMap.set(dateStr, { ...current, sessions: current.sessions + 1 });
        }
      });
    });

    return Array.from(dateMap.values());
  };

  // Prepare data for status chart
  const getStatusData = () => {
    const statusCounts = {
      active: 0,
      expired: 0,
      'signed-out': 0,
    };

    sessions.forEach((session) => {
      const status = getSessionStatus(session);
      statusCounts[status as keyof typeof statusCounts]++;
    });

    return [
      { name: 'Active', value: statusCounts.active, color: '#10b981' },
      { name: 'Expired', value: statusCounts.expired, color: '#f59e0b' },
      { name: 'Signed Out', value: statusCounts['signed-out'], color: '#3b82f6' },
    ];
  };

  // Prepare data for browser chart
  const getBrowserData = () => {
    const browserCounts: Record<string, number> = {};

    sessions.forEach((session) => {
      const browser = getBrowserInfo(session.userAgent);
      browserCounts[browser] = (browserCounts[browser] || 0) + 1;
    });

    const colors = {
      Chrome: '#4285F4',
      Firefox: '#FF7139',
      Safari: '#0fb5ee',
      Edge: '#0078D7',
      Other: '#718096',
    };

    return Object.entries(browserCounts).map(([name, value]) => ({
      name,
      value,
      color: colors[name as keyof typeof colors] || '#718096',
    }));
  };

  const dailyData = getDailySessionsData();
  const statusData = getStatusData();
  const browserData = getBrowserData();

  return (
    <div className="h-full min-h-[400px]">
      <Tabs
        value={chartType}
        onValueChange={(value) => setChartType(value as 'daily' | 'status' | 'browser')}
        className="h-full"
      >
        <TabsList className="mb-4">
          <TabsTrigger value="daily">Daily Sessions</TabsTrigger>
          <TabsTrigger value="status">Session Status</TabsTrigger>
          <TabsTrigger value="browser">Browsers</TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="h-[calc(100%-40px)]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip
                formatter={(value) => [`${value} sessions`, 'Count']}
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '6px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                }}
              />
              <Bar dataKey="sessions" fill="var(--primary)" radius={[4, 4, 0, 0]} animationDuration={1000} />
            </BarChart>
          </ResponsiveContainer>
        </TabsContent>

        <TabsContent value="status" className="h-[calc(100%-40px)]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
                nameKey="name"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                animationDuration={1000}
              >
                {statusData.map((entry) => (
                  <Cell key={`cell-${entry.name}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [`${value} sessions`, 'Count']}
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '6px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </TabsContent>

        <TabsContent value="browser" className="h-[calc(100%-40px)]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={browserData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
                nameKey="name"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                animationDuration={1000}
              >
                {browserData.map((entry) => (
                  <Cell key={`cell-${entry.name}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [`${value} sessions`, 'Count']}
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: '6px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </TabsContent>
      </Tabs>
    </div>
  );
}
