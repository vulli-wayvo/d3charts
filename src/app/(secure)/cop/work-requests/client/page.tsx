// src/app/work-requests/client/page.tsx
'use client';
import {} from 'lucide-react';
import {} from '@/components/ui/select';
import {} from '@/components/ui/table';
import {} from '@/components/ui/card';
import {} from '@/components/ui/tabs';
import {} from '@/components/ui/dialog';
import {} from '@/components/ui/alert';
import { WorkRequestsClientContent } from './page-content';
import PageShell from '@/components/core/page/page-shell';

// Mock client work request data
const _clientWorkRequests = [
  {
    id: 'WR-001',
    location: '123 Main St, Seattle, WA',
    guardType: 'Unarmed',
    start: '2025-03-15',
    end: '2025-04-15',
    status: 'bidding',
    client_rate: 35.0,
    bid_by: 'Metro One',
  },
  {
    id: 'WR-002',
    location: '456 Market Ave, Portland, OR',
    guardType: 'Armed',
    start: '2025-03-20',
    end: '2025-03-27',
    status: 'bidding',
    client_rate: null,
    bid_by: null,
  },
  {
    id: 'WR-003',
    location: '789 Tech Blvd, San Francisco, CA',
    guardType: 'Unarmed',
    start: '2025-04-01',
    end: null,
    status: 'pending-contract',
    client_rate: 40.0,
    bid_by: 'Security Pros, LLC',
  },
  {
    id: 'WR-004',
    location: '321 Hospital Dr, Chicago, IL',
    guardType: 'Off Duty Officer',
    start: '2025-03-10',
    end: '2025-03-31',
    status: 'active',
    client_rate: 55.0,
    bid_by: 'Metro One',
  },
  {
    id: 'WR-005',
    location: '555 Market St, Miami, FL',
    guardType: 'Vehicle',
    start: '2025-02-15',
    end: '2025-03-15',
    status: 'completed',
    client_rate: 45.0,
    bid_by: 'Elite Guard Services',
  },
];

export default function WorkRequestsClientPage() {
  return (
    <PageShell title="Work Requests">
      <WorkRequestsClientContent />
    </PageShell>
  );
}
