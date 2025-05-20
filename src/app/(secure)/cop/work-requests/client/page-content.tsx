'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import {
  ArrowUpDown,
  Bell,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Filter,
  LayoutGrid,
  LayoutList,
  Plus,
  Search,
  Shield,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { mockWorkRequests } from '../../dashboard/work-requests';

// Status options with their colors from the spec
const statusOptions = [
  { value: 'all', label: 'All', color: 'default' },
  { value: 'bidding', label: 'Pending Bid', color: 'amber' },
  { value: 'pending_contract', label: 'Pending Contract', color: 'blue' },
  { value: 'active', label: 'Active', color: 'green' },
  { value: 'completed', label: 'Completed', color: 'gray' },
  { value: 'rejected', label: 'Rejected', color: 'red' },
] as const;

export function WorkRequestsClientContent() {
  const [viewMode, setViewMode] = useState<'table' | 'list'>('table');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('newest');
  const itemsPerPage = 10;

  // Calculate request counts by status
  const requestCounts = mockWorkRequests.reduce(
    (acc, request) => {
      acc[request.status.toLowerCase()] = (acc[request.status.toLowerCase()] || 0) + 1;
      acc.all = (acc.all || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  // Filter and sort requests
  const filteredRequests = mockWorkRequests
    .filter((request) => selectedStatus === 'all' || request.status.toLowerCase() === selectedStatus)
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
        case 'oldest':
          return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
        case 'location':
          return a.location.toString().localeCompare(b.location.toString());
        default:
          return 0;
      }
    });

  // Pagination
  const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);
  const paginatedRequests = filteredRequests.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Calculate statistics
  const stats = {
    totalActive: mockWorkRequests.filter((r) => r.status === 'ACTIVE').length,
    awaitingAction: mockWorkRequests.filter((r) => ['BIDDING', 'PENDING_CONTRACT'].includes(r.status)).length,
    pendingMetroOne: mockWorkRequests.filter((r) => r.status === 'PEND_COST_CENTER').length,
  };

  // Get recently updated requests
  const recentlyUpdated = [...mockWorkRequests]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 3);

  return (
    <div className="flex flex-col gap-6 p-6 lg:flex-row">
      {/* Main Content */}
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="font-bold text-2xl">Work Requests</h1>
            <p className="text-[var(--muted-foreground)]">View and manage your work requests</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center rounded-lg border p-1">
              <Button
                variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('table')}
              >
                <LayoutList className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
            </div>
            <Button asChild>
              <Link href="/cop/work-requests/create/new">
                <Plus className="mr-2 h-4 w-4" />
                Create New Request
              </Link>
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="-translate-y-1/2 absolute top-1/2 left-3 h-4 w-4 transform text-[var(--muted-foreground)]" />
              <Input placeholder="Search by location, ID, guard type..." className="w-full pl-9" />
            </div>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="status">Status</SelectItem>
                <SelectItem value="location">Location</SelectItem>
              </SelectContent>
            </Select>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">
                  <Filter className="mr-2 h-4 w-4" />
                  More Filters
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">Date Range</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <Input type="date" placeholder="Start Date" />
                      <Input type="date" placeholder="End Date" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">Location</h4>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="downtown">Downtown Office</SelectItem>
                        <SelectItem value="campus">Main Campus</SelectItem>
                        <SelectItem value="warehouse">Warehouse</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">Guard Type</h4>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select guard type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="armed">Armed Security</SelectItem>
                        <SelectItem value="unarmed">Unarmed Security</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Status Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {statusOptions.map((status) => (
              <Button
                key={status.value}
                variant={selectedStatus === status.value ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => setSelectedStatus(status.value)}
                className={cn('rounded-full', selectedStatus === status.value && 'bg-[var(--primary)]/40 text-white')}
              >
                {status.label}
                <Badge variant="secondary" className="ml-2 bg-background/40">
                  {requestCounts[status.value] || 0}
                </Badge>
              </Button>
            ))}
          </div>
        </div>

        {/* Work Requests Table */}
        {viewMode === 'table' ? (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[120px]">
                      <Button variant="ghost" size="sm" className="flex items-center gap-1">
                        ID <ArrowUpDown className="h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>
                      <Button variant="ghost" size="sm" className="flex items-center gap-1">
                        Location <ArrowUpDown className="h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>Guard Type</TableHead>
                    <TableHead>
                      <Button variant="ghost" size="sm" className="flex items-center gap-1">
                        Start Date <ArrowUpDown className="h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Guards</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>
                        <Link
                          href={`/cop/work-requests/${request.id}`}
                          className="flex items-center text-[var(--primary)] hover:underline"
                        >
                          {request.id}
                          <ExternalLink className="ml-1 h-3 w-3" />
                        </Link>
                      </TableCell>
                      <TableCell>{/* <StatusBadge status={request.status} /> */}</TableCell>
                      <TableCell>{request.location.name}</TableCell>
                      <TableCell>{request.guardType.name}</TableCell>
                      <TableCell>{new Date(request.startDate).toLocaleDateString()}</TableCell>
                      <TableCell>{new Date(request.endDate).toLocaleDateString()}</TableCell>
                      <TableCell>{request.shifts.reduce((total, shift) => total + shift.guardCount, 0)}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/cop/work-requests/${request.id}`}>
                            {request.status === 'BIDDING' && 'Review Bid'}
                            {request.status === 'PENDING_CONTRACT' && 'Review & Sign'}
                            {request.status === 'ACTIVE' && 'View Schedule'}
                            {request.status === 'COMPLETED' && 'View Invoice'}
                            {!['BIDDING', 'PENDING_CONTRACT', 'ACTIVE', 'COMPLETED'].includes(request.status) && 'View'}
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {paginatedRequests.map((request) => (
              <Card key={request.id}>
                <CardContent className="p-4">
                  <div className="mb-4 flex items-start justify-between">
                    <Link
                      href={`/cop/work-requests/${request.id}`}
                      className="flex items-center text-[var(--primary)] hover:underline"
                    >
                      {request.id}
                      <ExternalLink className="ml-1 h-3 w-3" />
                    </Link>
                    {/* <StatusBadge status={request.status} /> */}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-[var(--muted-foreground)]" />
                      <span>{request.location.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[var(--muted-foreground)]" />
                      <span>
                        {new Date(request.startDate).toLocaleDateString()} -{' '}
                        {new Date(request.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-[var(--muted-foreground)]" />
                      <span>{request.guardType.name}</span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Button className="w-full" variant="outline" size="sm" asChild>
                      <Link href={`/cop/work-requests/${request.id}`}>
                        {request.status === 'BIDDING' && 'Review Bid'}
                        {request.status === 'PENDING_CONTRACT' && 'Review & Sign'}
                        {request.status === 'ACTIVE' && 'View Schedule'}
                        {request.status === 'COMPLETED' && 'View Invoice'}
                        {!['BIDDING', 'PENDING_CONTRACT', 'ACTIVE', 'COMPLETED'].includes(request.status) && 'View'}
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Pagination */}
        <div className="mt-4 flex items-center justify-between">
          <p className="text-[var(--muted-foreground)] text-sm">
            Showing {(currentPage - 1) * itemsPerPage + 1}-
            {Math.min(currentPage * itemsPerPage, filteredRequests.length)} of {filteredRequests.length} requests
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Information Panel */}
      <div className="w-full space-y-6 lg:w-80">
        {/* Request Statistics */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Request Statistics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span>Total Active</span>
              <span className="font-medium">{stats.totalActive}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Awaiting Your Action</span>
              <span className="font-medium">{stats.awaitingAction}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Pending Metro One</span>
              <span className="font-medium">{stats.pendingMetroOne}</span>
            </div>
          </CardContent>
        </Card>

        {/* Recently Updated */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recently Updated</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentlyUpdated.map((request) => (
              <div key={request.id} className="flex items-start gap-3">
                <Bell className="mt-1 h-4 w-4 text-[var(--muted-foreground)]" />
                <div>
                  <Link href={`/cop/work-requests/${request.id}`} className="text-[var(--primary)] hover:underline">
                    {request.id}
                  </Link>
                  <p className="text-[var(--muted-foreground)] text-sm">Status changed to {request.status}</p>
                  <p className="text-[var(--muted-foreground)] text-xs">
                    {new Date(request.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Quick Help
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Help</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible>
              {quickHelp.map((item, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-sm">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-[var(--muted-foreground)]">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            <Button className="w-full mt-4" variant="outline">
              <HelpCircle className="mr-2 h-4 w-4" />
              Contact Support
            </Button>
          </CardContent>
        </Card> */}
      </div>
    </div>
  );
}
