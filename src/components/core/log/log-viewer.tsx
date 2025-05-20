'use client';

import { useEffect, useState, useCallback } from 'react';
import { fetchLogs, type LogEntry } from '@/lib/core/server/logs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download, Logs, RefreshCw, Search } from 'lucide-react';
import LogLine from '@/components/core/log/log-line';
import PageLayout from '../page/PageLayout';
import PageShell from '../page/page-shell';

export default function LogViewer() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<LogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [logLevel, setLogLevel] = useState('all');
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(5000);
  const [source, setSource] = useState('all');

  const loadLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const logData = await fetchLogs();
      setLogs(logData);
      filterLogs(logData, searchQuery, logLevel, source);
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, logLevel, source]);

  const filterLogs = (logs: LogEntry[], query: string, level: string, src: string) => {
    let filtered = [...logs];

    if (query) {
      filtered = filtered.filter(
        (log) =>
          log.message.toLowerCase().includes(query.toLowerCase()) ||
          log.source.toLowerCase().includes(query.toLowerCase()),
      );
    }

    if (level !== 'all') {
      filtered = filtered.filter((log) => log.level === level);
    }

    if (src !== 'all') {
      filtered = filtered.filter((log) => log.source === src);
    }

    setFilteredLogs(filtered);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    filterLogs(logs, query, logLevel, source);
  };

  const handleLevelChange = (level: string) => {
    setLogLevel(level);
    filterLogs(logs, searchQuery, level, source);
  };

  const handleSourceChange = (src: string) => {
    setSource(src);
    filterLogs(logs, searchQuery, logLevel, src);
  };

  const handleDownload = () => {
    const logText = filteredLogs
      .map((log) => `[${log.timestamp}] [${log.level.toUpperCase()}] [${log.source}] ${log.message}`)
      .join('\n');

    const blob = new Blob([logText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `server-logs-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const toggleAutoRefresh = () => {
    setAutoRefresh(!autoRefresh);
  };

  useEffect(() => {
    loadLogs();

    // Set up auto-refresh
    let interval: NodeJS.Timeout | null = null;
    if (autoRefresh) {
      interval = setInterval(loadLogs, refreshInterval);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh, refreshInterval, loadLogs]);

  // Get unique sources for the filter
  const sources = ['all', ...new Set(logs.map((log) => log.source))];

  return (
    <PageShell noPadding title="Log Monitor">
      <PageLayout
        title="Log Monitor"
        icon={<Logs className="size-10 text-muted-foreground" />}
        subTitle="Monitor your server logs in real-time"
        toolbar={
          <>
            <Badge variant={autoRefresh ? 'default' : 'outline'} className="cursor-pointer" onClick={toggleAutoRefresh}>
              {autoRefresh ? 'Auto-refresh On' : 'Auto-refresh Off'}
            </Badge>
            <Select
              value={refreshInterval.toString()}
              onValueChange={(value) => setRefreshInterval(Number.parseInt(value))}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Refresh interval" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1000">Every 1 second</SelectItem>
                <SelectItem value="5000">Every 5 seconds</SelectItem>
                <SelectItem value="15000">Every 15 seconds</SelectItem>
                <SelectItem value="60000">Every minute</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={loadLogs} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
            <Button variant="outline" size="icon" onClick={handleDownload}>
              <Download className="h-4 w-4" />
            </Button>
          </>
        }
        filterSection={
          <div className="flex flex-col gap-4 p-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute top-2.5 left-2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search logs..."
                className="border-0 pl-8"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
            <Select value={logLevel} onValueChange={handleLevelChange}>
              <SelectTrigger className="w-[180px] border-0">
                <SelectValue placeholder="Log level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="info">Info</SelectItem>
                <SelectItem value="warn">Warning</SelectItem>
                <SelectItem value="error">Error</SelectItem>
                <SelectItem value="debug">Debug</SelectItem>
              </SelectContent>
            </Select>
            <Select value={source} onValueChange={handleSourceChange}>
              <SelectTrigger className="w-[180px] border-0">
                <SelectValue placeholder="Source" />
              </SelectTrigger>
              <SelectContent>
                {sources.map((src) => (
                  <SelectItem key={src} value={src}>
                    {src.charAt(0).toUpperCase() + src.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      >
        <Tabs defaultValue="logs" className="h-full w-full">
          <TabsList className="mx-2 mt-2">
            <TabsTrigger value="logs">Logs</TabsTrigger>
            <TabsTrigger value="stats">Statistics</TabsTrigger>
          </TabsList>
          <TabsContent value="logs" className="space-y-4 overflow-hidden">
            <div className="flex h-full flex-col overflow-hidden rounded-md border">
              <div className="grid shrink-0 grid-cols-12 border-b bg-muted p-2 font-mono text-xs">
                <div className="col-span-2">Timestamp</div>
                <div className="col-span-1">Level</div>
                <div className="col-span-2">Source</div>
                <div className="col-span-7">Message</div>
              </div>
              <div className="flex-1 overflow-y-auto font-mono text-sm">
                {isLoading ? (
                  <div className="p-4 text-center text-muted-foreground">Loading logs...</div>
                ) : filteredLogs.length > 0 ? (
                  // biome-ignore lint/suspicious/noArrayIndexKey: index is ok here
                  filteredLogs.map((log, index) => <LogLine key={index} log={log} />)
                ) : (
                  <div className="p-4 text-center text-muted-foreground">
                    {logs.length > 0 ? 'No logs match your filters' : 'No logs available'}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
          <TabsContent value="stats" className="overflow-auto p-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="font-medium text-sm">Total Logs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="font-bold text-2xl">{logs.length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="font-medium text-sm">Error Logs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="font-bold text-2xl text-red-500">
                    {logs.filter((log) => log.level === 'error').length}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="font-medium text-sm">Warning Logs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="font-bold text-2xl text-yellow-500">
                    {logs.filter((log) => log.level === 'warn').length}
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="font-medium text-sm">Logs by Source</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {sources
                      .filter((src) => src !== 'all')
                      .map((src) => (
                        <div key={src} className="flex items-center justify-between">
                          <span className="capitalize">{src}</span>
                          <span className="font-medium">{logs.filter((log) => log.source === src).length}</span>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="font-medium text-sm">Logs by Level</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-green-500">Info</span>
                      <span className="font-medium">{logs.filter((log) => log.level === 'info').length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-yellow-500">Warning</span>
                      <span className="font-medium">{logs.filter((log) => log.level === 'warn').length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-red-500">Error</span>
                      <span className="font-medium">{logs.filter((log) => log.level === 'error').length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-blue-500">Debug</span>
                      <span className="font-medium">{logs.filter((log) => log.level === 'debug').length}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </PageLayout>
    </PageShell>
  );
}
