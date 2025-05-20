// src/app/work-requests/affiliate/page.tsx
'use client';
import { WorkRequestsAffiliateContent } from './page-content';

// Mock affiliate work request data
const _affiliateWorkRequests = [
  {
    id: 'WR-101',
    client: 'Metro Bank',
    location: '123 Main St, Seattle, WA',
    guardType: 'Unarmed',
    start: '2025-03-15',
    end: '2025-04-15',
    status: 'bidding',
    affiliate_rate: null,
    assigned_at: '2025-03-02',
  },
  {
    id: 'WR-102',
    client: 'West Coast Tech',
    location: '789 Tech Blvd, San Francisco, CA',
    guardType: 'Armed',
    start: '2025-04-01',
    end: '2025-05-01',
    status: 'bidding',
    affiliate_rate: 30.0,
    assigned_at: '2025-03-01',
  },
  {
    id: 'WR-103',
    client: 'Healthcare Corp',
    location: '456 Medical Dr, Portland, OR',
    guardType: 'Unarmed',
    start: '2025-03-20',
    end: '2025-04-20',
    status: 'active',
    affiliate_rate: 28.5,
    assigned_at: '2025-02-20',
  },
  {
    id: 'WR-104',
    client: 'Northwest Manufacturing',
    location: '5432 Industrial Ave, Tacoma, WA',
    guardType: 'Armed',
    start: '2025-03-05',
    end: '2025-04-05',
    status: 'pending-contract',
    affiliate_rate: 32.0,
    assigned_at: '2025-02-28',
  },
  {
    id: 'WR-105',
    client: 'Pacific Data Center',
    location: '777 Server Rd, Vancouver, WA',
    guardType: 'Vehicle',
    start: '2025-02-10',
    end: '2025-03-10',
    status: 'completed',
    affiliate_rate: 35.0,
    assigned_at: '2025-01-05',
  },
];

export default function WorkRequestsAffiliatePage() {
  return <WorkRequestsAffiliateContent />;
}
