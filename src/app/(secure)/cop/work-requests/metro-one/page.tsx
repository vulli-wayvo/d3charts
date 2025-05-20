// src/app/work-requests/metro-one/page.tsx
'use client';
import { WorkRequestsMetroOneContent } from './page-content';

// Define mock work request data
const _workRequests = [
  {
    id: 'WR-001',
    client: 'Metro Bank',
    location: '123 Main St, Seattle, WA',
    guardType: 'Unarmed',
    start: '2025-03-15',
    end: '2025-04-15',
    status: 'bidding',
    client_rate: 35.0,
    affiliate_rate: 27.0,
    owner: 'Metro One',
    region: 'West',
  },
  {
    id: 'WR-002',
    client: 'Northeast Retail',
    location: '456 Market Ave, Portland, OR',
    guardType: 'Armed',
    start: '2025-03-20',
    end: '2025-03-27',
    status: 'bidding',
    client_rate: null,
    affiliate_rate: null,
    owner: 'John Smith',
    region: 'West',
  },
  {
    id: 'WR-003',
    client: 'West Coast Tech',
    location: '789 Tech Blvd, San Francisco, CA',
    guardType: 'Unarmed',
    start: '2025-04-01',
    end: null,
    status: 'pending-contract',
    client_rate: 40.0,
    affiliate_rate: 30.0,
    owner: 'Metro One',
    region: 'West',
  },
  {
    id: 'WR-004',
    client: 'Central Healthcare',
    location: '321 Hospital Dr, Chicago, IL',
    guardType: 'Off Duty Officer',
    start: '2025-03-10',
    end: '2025-03-31',
    status: 'active',
    client_rate: 55.0,
    affiliate_rate: 42.0,
    owner: 'Metro One',
    region: 'Central South',
  },
  {
    id: 'WR-005',
    client: 'Southern Markets',
    location: '555 Market St, Miami, FL',
    guardType: 'Vehicle',
    start: '2025-02-15',
    end: '2025-03-15',
    status: 'completed',
    client_rate: 45.0,
    affiliate_rate: 35.0,
    owner: 'Metro One',
    region: 'Central South',
  },
];

// Define affiliates for assignment
const _affiliates = [
  {
    id: '1',
    name: 'Security Pros, LLC',
    regions: ['West', 'Northeast'],
    guardTypes: ['Unarmed', 'Armed'],
  },
  {
    id: '2',
    name: 'Elite Guard Services',
    regions: ['West', 'Central South'],
    guardTypes: ['Unarmed', 'Armed', 'Vehicle'],
  },
  {
    id: '3',
    name: 'Professional Security Group',
    regions: ['Central South', 'Northeast'],
    guardTypes: ['Unarmed', 'Off Duty Officer'],
  },
  {
    id: '4',
    name: 'Shield Protection',
    regions: ['West'],
    guardTypes: ['Unarmed', 'Armed'],
  },
];

export default function WorkRequestsMetroOnePage() {
  return <WorkRequestsMetroOneContent />;
}
