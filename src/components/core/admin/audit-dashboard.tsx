'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useStore } from '@/lib/core/client/store';
import type { Audit } from '@/lib/common/ds/types/core/Audit';
import type { DBRow } from '@/lib/core/common/ds/types/filter';
import { format } from 'date-fns';
import {
  AlertCircle,
  ArrowUpDown,
  Calendar,
  Check,
  Clock,
  Database,
  FileText,
  Filter,
  Search,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDBRows } from '../hooks/useStoreHooks';
import PageShell from '../page/page-shell';
import PageLayout from '../page/PageLayout';

export default function AuditDashboard() {
  const [filteredData, setFilteredData] = useState<readonly DBRow<Audit>[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDatasource, setSelectedDatasource] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [selectedAttribute, setSelectedAttribute] = useState<string | null>(null);

  const store = useStore<Audit>({
    datasourceId: 'Audit',
    page: 'audit-page',
    alias: 'audit-all',
    limit: 2000,
    includeCount: true,
    onInitialized: async (store) => {
      await store.executeQuery({
        query: {},
      });
    },
  });
  const auditData = useDBRows(store);
  // const isLoading = useIsStoreBusy(store);
  // const error = useStoreError(store);
  // const sort = useFullSortState(store);

  useEffect(() => {
    let result = auditData;

    // Apply datasource filter
    if (selectedDatasource) {
      result = result.filter((item) => item.datasourceId === selectedDatasource);
    }

    // Apply user filter
    if (selectedUser) {
      result = result.filter((item) => item.updatedBy === selectedUser);
    }

    // Apply attribute filter
    if (selectedAttribute) {
      result = result.filter((item) => item.attributeCode === selectedAttribute);
    }

    // Apply search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (item) =>
          item.attributeCode.toLowerCase().includes(term) ||
          item.datasourceId.toLowerCase().includes(term) ||
          item.updatedBy.toLowerCase().includes(term) ||
          item.pkValue.toLowerCase().includes(term) ||
          item.oldStringValue?.toLowerCase().includes(term) ||
          item.newStringValue?.toLowerCase().includes(term),
      );
    }

    setFilteredData(result);
  }, [auditData, searchTerm, selectedDatasource, selectedUser, selectedAttribute]);

  // Extract unique values for filters
  const datasources = [...new Set(auditData.map((item) => item.datasourceId))];
  const users = [...new Set(auditData.map((item) => item.updatedBy))];
  const attributes = [...new Set(auditData.map((item) => item.attributeCode))];

  // Calculate statistics
  const totalChanges = auditData.length;
  const uniqueEntities = new Set(auditData.map((item) => `${item.datasourceId}-${item.pkValue}`)).size;
  const latestUpdate =
    auditData.length > 0 ? new Date(Math.max(...auditData.map((item) => new Date(item.updatedAt).getTime()))) : null;

  // Get value based on type
  const getValue = (record: DBRow<Audit>, isOld: boolean) => {
    switch (record.valueType) {
      case 'String':
        return isOld ? record.oldStringValue : record.newStringValue;
      case 'Double':
        return isOld ? record.oldDoubleValue : record.newDoubleValue;
      case 'Datetime': {
        const dateValue = isOld ? record.oldDatetimeValue : record.newDatetimeValue;
        return dateValue ? format(new Date(dateValue), 'PPpp') : null;
      }
      case 'Clob':
        return isOld ? record.oldClobValue : record.newClobValue;
      default:
        return isOld ? record.oldStringValue : record.newStringValue;
    }
  };

  // Determine change type
  const getChangeType = (record: DBRow<Audit>) => {
    const oldValue = getValue(record, true);
    const newValue = getValue(record, false);

    if (oldValue === null && newValue !== null) {
      return 'added';
    } else if (oldValue !== null && newValue === null) {
      return 'removed';
    } else if (record.attributeCode === 'activeFlag' && newValue === 'N') {
      return 'deactivated';
    } else if (record.attributeCode === 'activeFlag' && newValue === 'Y') {
      return 'activated';
    } else {
      return 'modified';
    }
  };

  return (
    <PageShell title="Data Audit Monitor" noPadding>
      <PageLayout
        title="Data Audit Monitor"
        subTitle="Track and review all data changes across your system"
        icon={<ShieldCheck className="size-10 text-muted-foreground" />}
        toolbar={
          <div className="flex items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="icon">
                    <FileText className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Export to CSV</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Calendar className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Date Range Filter</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        }
      >
        <div className="container mx-auto space-y-6 p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Changes</CardDescription>
                <CardTitle className="text-3xl">{totalChanges}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-muted-foreground text-xs">Across all data sources</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Unique Entities Modified</CardDescription>
                <CardTitle className="text-3xl">{uniqueEntities}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-muted-foreground text-xs">Distinct records affected</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Latest Update</CardDescription>
                <CardTitle className="text-lg">
                  {latestUpdate ? format(latestUpdate, 'MMM d, yyyy h:mm a') : 'N/A'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-1 text-muted-foreground text-xs">
                  <Clock className="h-3 w-3" />
                  {latestUpdate ? format(latestUpdate, "EEEE 'at' h:mm a") : 'No updates'}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col items-start gap-4 md:flex-row md:items-center">
            <div className="relative w-full md:w-96">
              <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search audit records..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9">
                    <Database className="mr-2 h-4 w-4" />
                    {selectedDatasource || 'Data Source'}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[200px]">
                  <DropdownMenuCheckboxItem
                    checked={selectedDatasource === null}
                    onCheckedChange={() => setSelectedDatasource(null)}
                  >
                    All Sources
                  </DropdownMenuCheckboxItem>
                  {datasources.map((source) => (
                    <DropdownMenuCheckboxItem
                      key={source}
                      checked={selectedDatasource === source}
                      onCheckedChange={() => setSelectedDatasource(source)}
                    >
                      {source}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9">
                    <User className="mr-2 h-4 w-4" />
                    {selectedUser || 'User'}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[200px]">
                  <DropdownMenuCheckboxItem
                    checked={selectedUser === null}
                    onCheckedChange={() => setSelectedUser(null)}
                  >
                    All Users
                  </DropdownMenuCheckboxItem>
                  {users.map((user) => (
                    <DropdownMenuCheckboxItem
                      key={user}
                      checked={selectedUser === user}
                      onCheckedChange={() => setSelectedUser(user)}
                    >
                      {user}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9">
                    <Filter className="mr-2 h-4 w-4" />
                    {selectedAttribute || 'Attribute'}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[200px]">
                  <DropdownMenuCheckboxItem
                    checked={selectedAttribute === null}
                    onCheckedChange={() => setSelectedAttribute(null)}
                  >
                    All Attributes
                  </DropdownMenuCheckboxItem>
                  {attributes.map((attr) => (
                    <DropdownMenuCheckboxItem
                      key={attr}
                      checked={selectedAttribute === attr}
                      onCheckedChange={() => setSelectedAttribute(attr)}
                    >
                      {attr}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <Tabs defaultValue="all" className="w-full">
            <TabsList>
              <TabsTrigger value="all">All Changes</TabsTrigger>
              <TabsTrigger value="modified">Modified</TabsTrigger>
              <TabsTrigger value="added">Added</TabsTrigger>
              <TabsTrigger value="status">Status Changes</TabsTrigger>
            </TabsList>
            <TabsContent value="all" className="mt-0 pt-4">
              <AuditTable data={filteredData} getValue={getValue} getChangeType={getChangeType} />
            </TabsContent>
            <TabsContent value="modified" className="mt-0 pt-4">
              <AuditTable
                data={filteredData.filter((record) => getChangeType(record) === 'modified')}
                getValue={getValue}
                getChangeType={getChangeType}
              />
            </TabsContent>
            <TabsContent value="added" className="mt-0 pt-4">
              <AuditTable
                data={filteredData.filter((record) => getChangeType(record) === 'added')}
                getValue={getValue}
                getChangeType={getChangeType}
              />
            </TabsContent>
            <TabsContent value="status" className="mt-0 pt-4">
              <AuditTable
                data={filteredData.filter((record) => ['activated', 'deactivated'].includes(getChangeType(record)))}
                getValue={getValue}
                getChangeType={getChangeType}
              />
            </TabsContent>
          </Tabs>
        </div>
      </PageLayout>
    </PageShell>
  );
}

interface AuditTableProps {
  data: readonly DBRow<Audit>[];
  getValue: (record: DBRow<Audit>, isOld: boolean) => string | number | null | undefined;
  getChangeType: (record: DBRow<Audit>) => string;
}

function AuditTable({ data, getValue, getChangeType }: AuditTableProps) {
  return (
    <Card>
      <ScrollArea className="h-[600px]">
        <Table>
          <TableHeader className="sticky top-0 bg-background">
            <TableRow>
              <TableHead className="w-[100px]">Audit ID</TableHead>
              <TableHead>
                <div className="flex items-center">
                  Timestamp
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </div>
              </TableHead>
              <TableHead>User</TableHead>
              <TableHead>Data Source</TableHead>
              <TableHead>PK Value</TableHead>
              <TableHead>Attribute</TableHead>
              <TableHead>Change Type</TableHead>
              <TableHead>Old Value</TableHead>
              <TableHead>New Value</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center">
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <AlertCircle className="mb-2 h-8 w-8" />
                    <p>No audit records found</p>
                    <p className="text-sm">Try adjusting your filters</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data.map((record) => {
                const changeType = getChangeType(record);
                const oldValue = getValue(record, true);
                const newValue = getValue(record, false);

                return (
                  <TableRow key={record.auditId}>
                    <TableCell className="font-medium">{record.auditId}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span>{format(new Date(record.updatedAt), 'MMM d, yyyy')}</span>
                        <span className="text-muted-foreground text-xs">
                          {format(new Date(record.updatedAt), 'h:mm:ss a')}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        {record.updatedBy}
                      </div>
                    </TableCell>
                    <TableCell>{record.datasourceId}</TableCell>
                    <TableCell>{record.pkValue}</TableCell>
                    <TableCell>{record.attributeCode}</TableCell>
                    <TableCell>
                      <ChangeTypeBadge type={changeType} />
                    </TableCell>
                    <TableCell>
                      <ValueDisplay value={oldValue} />
                    </TableCell>
                    <TableCell>
                      <ValueDisplay value={newValue} />
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </ScrollArea>
    </Card>
  );
}

function ChangeTypeBadge({ type }: { type: string }) {
  switch (type) {
    case 'added':
      return (
        <Badge variant="outline" className="border-green-200 bg-green-50 text-green-700">
          Added
        </Badge>
      );
    case 'removed':
      return (
        <Badge variant="outline" className="border-red-200 bg-red-50 text-red-700">
          Removed
        </Badge>
      );
    case 'modified':
      return (
        <Badge variant="outline" className="border-blue-200 bg-blue-50 text-blue-700">
          Modified
        </Badge>
      );
    case 'activated':
      return (
        <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700">
          Activated
        </Badge>
      );
    case 'deactivated':
      return (
        <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-700">
          Deactivated
        </Badge>
      );
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
}

function ValueDisplay({ value }: { value: string | number | null | undefined }) {
  if (value === null) {
    return <span className="text-muted-foreground italic">null</span>;
  }

  if (value === 'Y') {
    return <Check className="h-4 w-4 text-green-600" />;
  }

  if (value === 'N') {
    return <X className="h-4 w-4 text-red-600" />;
  }

  return <span>{value}</span>;
}
