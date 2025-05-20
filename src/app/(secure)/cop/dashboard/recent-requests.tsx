'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useRouter } from 'next/navigation';
import { useCOPWorkRequestsRecentStore } from '../work-requests/hooks/use-store';
import { useDBRows } from '@/components/core/hooks/useStoreHooks';
import { parseISO } from 'date-fns';
import { WORK_REQUEST_STATUS_OPTIONS } from '@/lib/common/ds/types/cop/COPWorkRequests';
import { ExternalLink } from 'lucide-react';

export function RecentRequests() {
  const store = useCOPWorkRequestsRecentStore();
  const rows = useDBRows(store);
  const router = useRouter();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Work Requests</CardTitle>
      </CardHeader>
      <CardContent>
        <Table width="100%">
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Guard Type</TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((request) => (
              <TableRow key={request.workRequestId}>
                <TableCell
                  className="flex cursor-pointer items-center gap-2 text-blue-500 hover:underline"
                  onClick={() => {
                    if (request.status === 'draft') {
                      router.push(`/cop/work-requests/create/${request.workRequestId}`);
                    } else {
                      router.push(`/cop/work-requests/edit/${request.workRequestId}`);
                    }
                  }}
                >
                  {request.workRequestId} <ExternalLink className="h-4 w-4" />
                </TableCell>
                <TableCell>
                  <p className="text-sm">
                    {request.storeNumber} - {request.addressLine1}
                  </p>
                  <p className="text-sm">
                    {request.city} {request.stateProvince}
                  </p>
                </TableCell>
                <TableCell>{request.guardTypeId}</TableCell>
                <TableCell>{request.startDate && parseISO(request.startDate).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge variant={request.status === 'active' ? 'default' : 'secondary'}>
                    {WORK_REQUEST_STATUS_OPTIONS[request.status]?.label}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
