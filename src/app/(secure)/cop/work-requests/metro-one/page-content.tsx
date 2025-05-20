'use client';

import { useState } from 'react';
import { Search, Filter, FileText, Clock, ArrowRight, ExternalLink, DollarSign, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Link from 'next/link';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { StatusBadge } from '../client/status-badge';

export function WorkRequestsMetroOneContent() {
  const [activeTab, setActiveTab] = useState('all');
  const [bidDialogOpen, setBidDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);

  const handleBidClick = (request: any) => {
    setSelectedRequest(request);
    setBidDialogOpen(true);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-bold text-2xl">Work Requests</h1>
          <p className="text-[var(--muted-foreground)]">Review and manage incoming work requests</p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <FileText className="mr-2 h-5 w-5" />
              New Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-bold text-3xl">8</p>
            <p className="text-[var(--muted-foreground)]">Awaiting review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <Clock className="mr-2 h-5 w-5" />
              Active Assignments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-bold text-3xl">15</p>
            <p className="text-[var(--muted-foreground)]">In progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <DollarSign className="mr-2 h-5 w-5" />
              Pending Bids
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-bold text-3xl">4</p>
            <p className="text-[var(--muted-foreground)]">Awaiting response</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search className="-translate-y-1/2 absolute top-1/2 left-3 h-4 w-4 transform text-[var(--muted-foreground)]" />
            <Input placeholder="Search work requests..." className="w-full pl-9" />
          </div>
          <Select>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Regions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Regions</SelectItem>
              <SelectItem value="west">West</SelectItem>
              <SelectItem value="northeast">Northeast</SelectItem>
              <SelectItem value="central">Central</SelectItem>
              <SelectItem value="southeast">Southeast</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" />
            More Filters
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="all">All Requests</TabsTrigger>
            <TabsTrigger value="new">New</TabsTrigger>
            <TabsTrigger value="bidding">Bidding</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="invoicing">Invoicing</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Guard Type</TableHead>
                      <TableHead>Start Date</TableHead>
                      <TableHead>End Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <Link
                          href="/cop/work-requests/WR-2024-001"
                          className="flex items-center text-[var(--primary)] hover:underline"
                        >
                          WR-2024-001
                          <ExternalLink className="ml-1 h-3 w-3" />
                        </Link>
                      </TableCell>
                      <TableCell>Acme Corp</TableCell>
                      <TableCell>Downtown Office</TableCell>
                      <TableCell>Armed Security</TableCell>
                      <TableCell>Mar 15, 2024</TableCell>
                      <TableCell>Mar 30, 2024</TableCell>
                      <TableCell>
                        <StatusBadge status="bidding" />
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleBidClick({
                                id: 'WR-2024-001',
                                client: 'Acme Corp',
                                location: 'Downtown Office',
                                guardType: 'Armed Security',
                                start: '2024-03-15',
                                end: '2024-03-30',
                              })
                            }
                          >
                            <DollarSign className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" asChild>
                            <Link href="/cop/work-requests/WR-2024-001">
                              <ArrowRight className="h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={bidDialogOpen} onOpenChange={setBidDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit Bid</DialogTitle>
            <DialogDescription>Review request details and submit your bid.</DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <div className="mb-4 space-y-1">
              <p className="font-medium text-sm">Request ID: {selectedRequest?.id}</p>
              <p className="text-[var(--muted-foreground)] text-sm">
                {selectedRequest?.client} - {selectedRequest?.location} ({selectedRequest?.guardType})
              </p>
            </div>

            <div className="space-y-4">
              <div className="rounded-md border p-4">
                <h4 className="mb-2 font-medium text-sm">Schedule Details</h4>
                <div className="text-sm">
                  <p>
                    <span className="font-medium">Start Date:</span> {selectedRequest?.start}
                  </p>
                  <p>
                    <span className="font-medium">End Date:</span> {selectedRequest?.end}
                  </p>
                  <p>
                    <span className="font-medium">Guard Type:</span> {selectedRequest?.guardType}
                  </p>
                </div>
              </div>

              <div className="rounded-md border p-4">
                <h4 className="mb-2 font-medium text-sm">Bid Details</h4>
                <div className="space-y-2">
                  <Input type="number" placeholder="Enter hourly rate ($)" className="w-full" />
                  <Input type="text" placeholder="Additional notes (optional)" className="w-full" />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setBidDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setBidDialogOpen(false)}>
              <CheckCircle className="mr-2 h-4 w-4" />
              Submit Bid
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
