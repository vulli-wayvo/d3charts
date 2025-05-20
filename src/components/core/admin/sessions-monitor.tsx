'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { UserSessions } from '@/lib/common/ds/types/core/UserSessions';
import { useStore } from '@/lib/core/client/store';
import type { DBRow } from '@/lib/core/common/ds/types/filter';
import { isAfter, parseISO } from 'date-fns';
import { AlertTriangle, Calendar, Clock, RefreshCw, Shield, Users } from 'lucide-react';
import { Suspense } from 'react';
import Suspended from '../common/Suspended';
import { useDBRows, useIsStoreBusy, useStoreError } from '../hooks/useStoreHooks';
import Filters from '../page/filters';
import DataTable from '../page/table';
import useTable from '../page/useTable';
import SessionsChart from './sessions-chart';
import useSmartSearchColumns from './useSmartSearchColumns';
import useTableColumns from './useTableColumns';
import { Separator } from '@/components/ui/separator';

export default function SessionsMonitor() {
  const store = useStore<UserSessions>({
    datasourceId: 'UserSessions',
    page: 'user-sessions-page',
    alias: 'user-sessions-all',
    limit: 2000,
    includeCount: true,
    onInitialized: async (store) => {
      await store.executeQuery({
        query: {},
      });
    },
  });
  const sessions = useDBRows(store);
  const isRefreshing = useIsStoreBusy(store);
  const error = useStoreError(store);

  const tableColumns = useTableColumns(store);
  const smartSearchColumns = useSmartSearchColumns();
  const table = useTable<UserSessions>({
    store,
    tableColumns,
  });

  const handleRefresh = () => {
    store?.refresh();
  };

  const getSessionStatus = (session: DBRow<UserSessions>) => {
    const now = new Date();
    const expiresAt = parseISO(session.expiresAt);

    if (session.signedOutAt) {
      return 'signed-out';
    } else if (isAfter(now, expiresAt)) {
      return 'expired';
    } else {
      return 'active';
    }
  };

  const activeSessions = sessions.filter((session) => getSessionStatus(session) === 'active').length;
  const expiredSessions = sessions.filter((session) => getSessionStatus(session) === 'expired').length;
  const signedOutSessions = sessions.filter((session) => getSessionStatus(session) === 'signed-out').length;
  const totalSessions = sessions.length;

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50 dark:bg-red-900/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
            <AlertTriangle size={20} />
            Error Loading Sessions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-600 dark:text-red-400">{error}</p>
          <Button variant="outline" className="mt-4" onClick={handleRefresh}>
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-1 flex-col space-y-6 overflow-hidden">
      {/* Stats Cards */}
      <div className="grid shrink-0 grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="font-medium text-muted-foreground text-sm">Total Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <Users className="mr-2 h-4 w-4 text-muted-foreground" />
              <div className="font-bold text-2xl">{totalSessions}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="font-medium text-muted-foreground text-sm">Active Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <Shield className="mr-2 h-4 w-4 text-green-500" />
              <div className="font-bold text-2xl">{activeSessions}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="font-medium text-muted-foreground text-sm">Expired Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <Clock className="mr-2 h-4 w-4 text-amber-500" />
              <div className="font-bold text-2xl">{expiredSessions}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="font-medium text-muted-foreground text-sm">Signed Out</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <Calendar className="mr-2 h-4 w-4 text-blue-500" />
              <div className="font-bold text-2xl">{signedOutSessions}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="table" className="flex flex-1 flex-col overflow-hidden">
        <div className="mb-4 flex w-full shrink-0 items-center justify-stretch gap-2">
          <TabsList className="shrink-0 p-0">
            <TabsTrigger value="table">Table View</TabsTrigger>
            <TabsTrigger value="chart">Analytics</TabsTrigger>
          </TabsList>
          <Separator orientation="vertical" />
          <div className="flex flex-1 items-center rounded-xl border bg-background">
            <div className="relative flex-1">
              <Suspense fallback={<Suspended name="Filters" />}>
                <Filters
                  border="none"
                  store={store}
                  table={table}
                  columns={smartSearchColumns}
                  pageId="user-sessions-page"
                  itemId="user-sessions"
                  disableSavedSearches
                />
              </Suspense>
            </div>
            <Button className="shrink-0" variant="ghost" size="icon" onClick={handleRefresh} disabled={isRefreshing}>
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        <TabsContent value="table" className="mt-0 flex-1">
          <Card className="flex h-full flex-1 flex-col overflow-hidden p-0">
            <CardContent className="relative flex-1 overflow-hidden">
              <DataTable table={table} store={store} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="chart" className="mt-0 flex-1 overflow-hidden">
          <Card className="flex h-full flex-1 flex-col overflow-hidden">
            <CardHeader className="shrink-0 pb-1">
              <CardTitle>Sessions Analytics</CardTitle>
              <CardDescription>Visual representation of user session activity over time.</CardDescription>
            </CardHeader>
            <CardContent className="relative flex-1 overflow-auto">
              <SessionsChart sessions={sessions} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
