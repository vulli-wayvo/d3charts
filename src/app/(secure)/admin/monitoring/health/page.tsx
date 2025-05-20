'use client';

import { MemoryChart } from '@/components/core/admin/memory-chart';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PageLayout from '@/components/core/page/PageLayout';
import { formatDistanceToNow } from 'date-fns';
import {
  ArrowDownUp,
  CheckCircle,
  Clock,
  Database,
  HardDrive,
  RefreshCcw,
  Server,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import PageShell from '@/components/core/page/page-shell';
import type { PoolStatus } from '@/lib/core/server/db';

interface HealthData {
  status: string;
  timestamp: string;
  version: string;
  services: {
    database: {
      status: string;
      responseTime: string;
      poolStatus: PoolStatus;
    };
    server: {
      status: string;
      uptime: number;
      memoryUsage: {
        rss: string;
        heapTotal: string;
        heapUsed: string;
      };
      systemMemory: {
        total: string;
        free: string;
        used: string;
      };
      platform: string;
      nodeVersion: string;
    };
  };
  metrics: {
    responseTime: string;
  };
}

export default function HealthDashboard() {
  const [healthData, setHealthData] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchHealthData = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/health');
      const data = await response.json();
      setHealthData(data);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to fetch health data:', error);
    } finally {
      setLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: only run on mount
  useEffect(() => {
    fetchHealthData();

    // Set up polling every 30 seconds
    const interval = setInterval(fetchHealthData, 30000);

    return () => clearInterval(interval);
  }, []); // Removed fetchHealthData from dependencies

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m ${remainingSeconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    } else {
      return `${remainingSeconds}s`;
    }
  };

  const parseMemoryValue = (value: string) => {
    const match = value.match(/^([\d.]+)([A-Z]+)$/);
    if (match) {
      const [, num, unit] = match;
      return { value: Number.parseFloat(num), unit };
    }
    return { value: 0, unit: '' };
  };

  const calculateMemoryPercentage = (used: string, total: string) => {
    const usedMem = parseMemoryValue(used);
    const totalMem = parseMemoryValue(total);

    if (usedMem.unit === totalMem.unit) {
      return (usedMem.value / totalMem.value) * 100;
    }

    // Simple conversion if units are different (GB to MB or vice versa)
    if (usedMem.unit === 'MB' && totalMem.unit === 'GB') {
      return (usedMem.value / (totalMem.value * 1024)) * 100;
    } else if (usedMem.unit === 'GB' && totalMem.unit === 'MB') {
      return ((usedMem.value * 1024) / totalMem.value) * 100;
    }

    return 0;
  };

  const getStatusColor = (status: string) => {
    return status.toLowerCase() === 'healthy' ? 'text-green-500' : 'text-red-500';
  };

  const getStatusIcon = (status: string) => {
    return status.toLowerCase() === 'healthy' ? (
      <CheckCircle className="h-5 w-5 text-green-500" />
    ) : (
      <XCircle className="h-5 w-5 text-red-500" />
    );
  };

  if (loading && !healthData) {
    return (
      <div className="container mx-auto p-4 md:p-6 lg:p-8">
        <div className="mb-8 flex items-center justify-between">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: index is fine here
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
        <div className="mt-8">
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }
  const poolStatus = healthData?.services.database.poolStatus;

  return (
    <PageShell noPadding title="Health Dashboard">
      <PageLayout
        icon={<Stethoscope className="size-10 text-muted-foreground" />}
        title="Health Dashboard"
        subTitle={
          <p className="text-muted-foreground">
            {healthData && (
              <>
                <span className="font-medium">Version:</span> {healthData.version} |
                <span className="ml-2 font-medium">Last updated:</span>{' '}
                {lastUpdated ? formatDistanceToNow(lastUpdated, { addSuffix: true }) : 'Just now'}
              </>
            )}
          </p>
        }
        toolbar={
          <Button onClick={fetchHealthData} variant="default" className="gap-2" data-tip="Manually refresh health data">
            <RefreshCcw className="h-4 w-4" />
            Refresh
          </Button>
        }
      >
        <div className="container mx-auto h-full overflow-auto p-4 md:p-6 lg:p-8">
          {healthData && (
            <>
              <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {/* Overall Status Card */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div className="space-y-1">
                      <CardTitle>Overall Status</CardTitle>
                      <CardDescription>System health status</CardDescription>
                    </div>
                    {getStatusIcon(healthData.status)}
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 font-bold text-2xl">
                      <span className={getStatusColor(healthData.status)}>
                        {healthData.status.charAt(0).toUpperCase() + healthData.status.slice(1)}
                      </span>
                    </div>
                    <p className="mt-2 flex items-center gap-1 text-muted-foreground text-xs">
                      <Clock className="h-3 w-3" />
                      Response Time: {healthData.metrics.responseTime}
                    </p>
                  </CardContent>
                </Card>

                {/* Database Status Card */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div className="space-y-1">
                      <CardTitle>Database</CardTitle>
                      <CardDescription>Database connection status</CardDescription>
                    </div>
                    <Database className="h-5 w-5 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 font-bold text-2xl">
                      {getStatusIcon(healthData.services.database.status)}
                      <span className={getStatusColor(healthData.services.database.status)}>
                        {healthData.services.database.status.charAt(0).toUpperCase() +
                          healthData.services.database.status.slice(1)}
                      </span>
                    </div>
                    <p className="mt-2 flex items-center gap-1 text-muted-foreground text-xs">
                      <ArrowDownUp className="h-3 w-3" />
                      Response Time: {healthData.services.database.responseTime}
                      <span className="text-muted-foreground text-xs">
                        Idle: {poolStatus?.idleCount}/{poolStatus?.totalCount}
                        {(poolStatus?.expiredCount ?? 0) > 0 && `Exp: ${poolStatus?.expiredCount}}`}
                        {(poolStatus?.waitingCount ?? 0) > 0 && `Wait: ${poolStatus?.waitingCount}`}
                        {(poolStatus?.listenerCount ?? 0) > 0 && `Lsn: ${poolStatus?.listenerCount}`}
                      </span>
                    </p>
                  </CardContent>
                </Card>

                {/* Server Status Card */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div className="space-y-1">
                      <CardTitle>Server</CardTitle>
                      <CardDescription>Application server status</CardDescription>
                    </div>
                    <Server className="h-5 w-5 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 font-bold text-2xl">
                      {getStatusIcon(healthData.services.server.status)}
                      <span className={getStatusColor(healthData.services.server.status)}>
                        {healthData.services.server.status.charAt(0).toUpperCase() +
                          healthData.services.server.status.slice(1)}
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-1 text-muted-foreground text-xs">
                        <Clock className="h-3 w-3" />
                        Uptime: {formatUptime(healthData.services.server.uptime)}
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground text-xs">
                        <HardDrive className="h-3 w-3" />
                        {healthData.services.server.platform}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Tabs defaultValue="memory" className="w-full">
                <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
                  <TabsTrigger value="memory">Memory Usage</TabsTrigger>
                  <TabsTrigger value="details">System Details</TabsTrigger>
                </TabsList>
                <TabsContent value="memory" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Memory Usage</CardTitle>
                      <CardDescription>Current memory allocation and usage</CardDescription>
                    </CardHeader>
                    <CardContent className="pb-2">
                      <div className="grid gap-8 md:grid-cols-2">
                        <div className="space-y-6">
                          <div>
                            <div className="mb-2 flex items-center justify-between">
                              <h4 className="font-medium text-sm">Heap Memory</h4>
                              <span className="text-muted-foreground text-sm">
                                {healthData.services.server.memoryUsage.heapUsed} /{' '}
                                {healthData.services.server.memoryUsage.heapTotal}
                              </span>
                            </div>
                            <Progress
                              value={calculateMemoryPercentage(
                                healthData.services.server.memoryUsage.heapUsed,
                                healthData.services.server.memoryUsage.heapTotal,
                              )}
                              className="h-2"
                            />
                            <p className="mt-1 text-muted-foreground text-xs">
                              RSS: {healthData.services.server.memoryUsage.rss}
                            </p>
                          </div>
                          <div>
                            <div className="mb-2 flex items-center justify-between">
                              <h4 className="font-medium text-sm">System Memory</h4>
                              <span className="text-muted-foreground text-sm">
                                {healthData.services.server.systemMemory.used} /{' '}
                                {healthData.services.server.systemMemory.total}
                              </span>
                            </div>
                            <Progress
                              value={calculateMemoryPercentage(
                                healthData.services.server.systemMemory.used,
                                healthData.services.server.systemMemory.total,
                              )}
                              className="h-2"
                            />
                            <p className="mt-1 text-muted-foreground text-xs">
                              Free: {healthData.services.server.systemMemory.free}
                            </p>
                          </div>
                        </div>
                        <div className="h-[250px]">
                          <MemoryChart
                            heapUsed={parseMemoryValue(healthData.services.server.memoryUsage.heapUsed).value}
                            heapTotal={parseMemoryValue(healthData.services.server.memoryUsage.heapTotal).value}
                            systemUsed={parseMemoryValue(healthData.services.server.systemMemory.used).value}
                            systemTotal={parseMemoryValue(healthData.services.server.systemMemory.total).value}
                            heapUnit={parseMemoryValue(healthData.services.server.memoryUsage.heapUsed).unit}
                            systemUnit={parseMemoryValue(healthData.services.server.systemMemory.used).unit}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="details" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>System Details</CardTitle>
                      <CardDescription>Technical information about the server</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="space-y-4">
                          <div>
                            <h4 className="mb-1 font-medium text-sm">Platform</h4>
                            <p className="text-sm">{healthData.services.server.platform}</p>
                          </div>
                          <div>
                            <h4 className="mb-1 font-medium text-sm">Node Version</h4>
                            <p className="text-sm">{healthData.services.server.nodeVersion}</p>
                          </div>
                          <div>
                            <h4 className="mb-1 font-medium text-sm">App Version</h4>
                            <p className="text-sm">{healthData.version}</p>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <h4 className="mb-1 font-medium text-sm">Server Uptime</h4>
                            <p className="text-sm">{formatUptime(healthData.services.server.uptime)}</p>
                          </div>
                          <div>
                            <h4 className="mb-1 font-medium text-sm">Last Health Check</h4>
                            <p className="text-sm">{new Date(healthData.timestamp).toLocaleString()}</p>
                          </div>
                          <div>
                            <h4 className="mb-1 font-medium text-sm">Response Time</h4>
                            <p className="text-sm">{healthData.metrics.responseTime}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="border-t pt-6">
                      <p className="text-muted-foreground text-xs">
                        Health data is automatically refreshed every 30 seconds. Last refresh:{' '}
                        {lastUpdated?.toLocaleTimeString()}
                      </p>
                    </CardFooter>
                  </Card>
                </TabsContent>
              </Tabs>
            </>
          )}
        </div>
      </PageLayout>
    </PageShell>
  );
}
