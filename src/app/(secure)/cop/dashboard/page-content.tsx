'use client';

import { CreateButton } from './create-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {} from '@/components/ui/table';
import { mockWorkRequests } from './work-requests';
import {
  AlertCircle,
  Calendar,
  FileCheck,
  FileSignature,
  FileText,
  FolderKanban,
  MapIcon,
  Receipt,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useClientSessionSnapshot } from '@/components/core/session-provider';
import { useCOPWorkRequestsDashboardStore } from '../work-requests/hooks/use-store';
import { useDBRows } from '@/components/core/hooks/useStoreHooks';
import { StatusCard } from './status-card';
import { RecentRequests } from './recent-requests';

// Calculate dashboard statistics
const calculateDashboardStats = () => {
  const now = new Date();
  const nextWeek = new Date(now);
  nextWeek.setDate(now.getDate() + 7);

  return {
    totalWorkRequests: mockWorkRequests.length,
    workRequestsByStatus: {
      active: mockWorkRequests.filter((wr) => wr.status === 'ACTIVE').length,
      pending: mockWorkRequests.filter((wr) => wr.status === 'BIDDING').length,
      completed: mockWorkRequests.filter((wr) => wr.status === 'COMPLETED').length,
      rejected: mockWorkRequests.filter((wr) => wr.status === 'REJECTED').length,
    },
    upcomingWork: mockWorkRequests.filter((wr) => {
      const startDate = new Date(wr.startDate);
      return startDate >= now && startDate <= nextWeek && wr.status !== 'ACTIVE';
    }).length,
    pendingActions: mockWorkRequests.filter((wr) =>
      ['BIDDING', 'PENDING_CONTRACT', 'PEND_COST_CENTER'].includes(wr.status),
    ).length,
  };
};

const summaryStats = calculateDashboardStats();

const actionItems = [
  {
    id: 1,
    type: 'bid',
    title: 'Review New Bid for Downtown Office',
    location: 'Downtown Office',
    dueDate: '2024-03-20',
    priority: 'High',
  },
  {
    id: 2,
    type: 'contract',
    title: 'Sign Contract for Warehouse Security',
    location: 'Warehouse',
    dueDate: '2024-03-22',
    priority: 'Medium',
  },
  {
    id: 3,
    type: 'invoice',
    title: 'Pay March Invoice',
    amount: 125000,
    dueDate: '2024-03-25',
    priority: 'High',
  },
];

const _recentWorkRequests = [
  {
    id: 'WR001',
    location: 'Downtown Office',
    guardType: 'Armed',
    startDate: '2024-03-15',
    status: 'Active',
  },
  {
    id: 'WR002',
    location: 'Warehouse',
    guardType: 'Unarmed',
    startDate: '2024-03-18',
    status: 'Pending',
  },
  {
    id: 'WR003',
    location: 'Retail Store',
    guardType: 'Armed',
    startDate: '2024-03-20',
    status: 'Active',
  },
];

export function ClientDashboardContent() {
  const store = useCOPWorkRequestsDashboardStore();
  const rows = useDBRows(store);
  const session = useClientSessionSnapshot();
  const router = useRouter();
  return (
    <div className="flex min-h-0 flex-1 flex-col space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-bold text-2xl">Dashboard</h1>
          <p className="text-neutral-500">Welcome back, {session.name}</p>
        </div>
        {/* <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-500" />
            <Input placeholder="Search..." className="w-64 pl-9" />
          </div>
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" />
            Filters
          </Button>
        </div> */}
        <CreateButton
          actions={[
            {
              id: 'create-work-request',
              label: 'Create Work Request',
              icon: FileText,
              description: 'Create a new work request',
              onClick: () => router.push('/cop/work-requests/create/new'),
            },
            {
              id: 'view-work-requests',
              label: 'View All Work Requests',
              icon: FolderKanban,
              description: 'View all work requests',
              onClick: () => router.push('/cop/work-requests/list'),
            },
            {
              id: 'view-locations',
              label: 'View Locations',
              icon: MapIcon,
              description: 'View all locations',
              onClick: () => void 0,
            },
            {
              id: 'view-invoices',
              label: 'View Invoices',
              icon: Receipt,
              description: 'View all invoices',
              onClick: () => void 0,
            },
          ]}
        />
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...rows]
          .sort((a, b) => a.status.localeCompare(b.status))
          .map((row) => {
            return <StatusCard key={row.status} row={row} />;
          })}
      </div>

      {/* Additional Statistics */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="p-0">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-purple-100 p-2">
                <Calendar className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-neutral-500 text-sm">Upcoming Work</p>
                <h3 className="font-bold text-2xl">{summaryStats.upcomingWork}</h3>
                <p className="text-neutral-500 text-xs">Starting next 7 days</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="p-0">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-orange-100 p-2">
                <AlertCircle className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-neutral-500 text-sm">Pending Actions</p>
                <h3 className="font-bold text-2xl">{summaryStats.pendingActions}</h3>
                <p className="text-neutral-500 text-xs">Require your attention</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-3">
          {/* Action Items */}
          <Card>
            <CardHeader>
              <CardTitle>Action Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {actionItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-lg border p-4">
                    <div className="flex items-center gap-4">
                      {item.type === 'bid' && <FileCheck className="h-5 w-5 text-blue-600" />}
                      {item.type === 'contract' && <FileSignature className="h-5 w-5 text-purple-600" />}
                      {item.type === 'invoice' && <Receipt className="h-5 w-5 text-green-600" />}
                      <div>
                        <h4 className="font-medium">{item.title}</h4>
                        <p className="text-neutral-500 text-sm">{item.location}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge variant={item.priority === 'High' ? 'destructive' : 'secondary'}>{item.priority}</Badge>
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Work Requests */}
          <RecentRequests />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Quick Actions */}
          {/* <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <Button
                  variant="outline"
                  className="h-24 flex flex-col items-center justify-center gap-2"
                  onClick={() => router.push("/cop/work-requests/create")}
                >
                  <Plus className="h-6 w-6" />
                  <span>New Work Request</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-24 flex flex-col items-center justify-center gap-2"
                  onClick={() => router.push("/cop/work-requests/client")}
                >
                  <List className="h-6 w-6" />
                  <span>View All Requests</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-24 flex flex-col items-center justify-center gap-2"
                >
                  <Map className="h-6 w-6" />
                  <span>View Locations</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-24 flex flex-col items-center justify-center gap-2"
                >
                  <FileSpreadsheet className="h-6 w-6" />
                  <span>Invoices</span>
                </Button>
              </div>
            </CardContent>
          </Card> */}

          {/* <Card>
            <CardHeader>
              <CardTitle>Financial Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <h4 className="font-medium text-sm text-muted-foreground">
                      Current Month Spending
                    </h4>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold">
                        {formatCurrency(financialOverview.currentMonthSpend)}
                      </span>
                      {financialOverview.currentMonthSpend >
                      financialOverview.monthlyTrend[
                        financialOverview.monthlyTrend.length - 2
                      ].amount ? (
                        <ArrowUp className="h-4 w-4 text-red-500" />
                      ) : (
                        <ArrowDown className="h-4 w-4 text-green-500" />
                      )}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    vs.{" "}
                    {formatCurrency(
                      financialOverview.monthlyTrend[
                        financialOverview.monthlyTrend.length - 2
                      ].amount
                    )}{" "}
                    last month
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <h4 className="font-medium text-sm text-muted-foreground">
                      Pending Costs
                    </h4>
                    <p className="text-xl font-semibold">
                      {formatCurrency(financialOverview.pendingCosts)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Active work requests
                    </p>
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-medium text-sm text-muted-foreground">
                      Forecasted Spend
                    </h4>
                    <p className="text-xl font-semibold">
                      {formatCurrency(financialOverview.forecastedSpend)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Next 3 months
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium text-sm text-muted-foreground">
                    YTD Spending
                  </h4>
                  <p className="text-2xl font-bold">
                    {formatCurrency(financialOverview.ytdSpending)}
                  </p>
                  <div className="h-[60px] w-full">
                    <div className="flex items-end justify-between h-full gap-1">
                      {financialOverview.monthlyTrend.map((month, index) => (
                        <div
                          key={month.month}
                          className="relative flex flex-col items-center"
                        >
                          <div
                            className={cn(
                              "w-12 rounded-t",
                              index ===
                                financialOverview.monthlyTrend.length - 1
                                ? "bg-blue-500"
                                : "bg-blue-200"
                            )}
                            style={{
                              height: `${
                                (month.amount /
                                  Math.max(
                                    ...financialOverview.monthlyTrend.map(
                                      (m) => m.amount
                                    )
                                  )) *
                                50
                              }px`,
                            }}
                          />
                          <span className="text-xs mt-1">{month.month}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium text-sm text-muted-foreground">
                    Cost by Location
                  </h4>
                  <div className="space-y-2">
                    {financialOverview.costByLocation.map((item) => (
                      <div
                        key={item.location}
                        className="flex justify-between items-center p-2 bg-muted rounded"
                      >
                        <span className="text-sm">{item.location}</span>
                        <span className="font-medium">
                          {formatCurrency(item.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>


              </div>
            </CardContent>
          </Card> */}
        </div>
      </div>
    </div>
  );
}
