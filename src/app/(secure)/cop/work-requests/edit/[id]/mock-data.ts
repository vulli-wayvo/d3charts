import type { WorkRequestStatus } from '@/app/(secure)/cop/work-requests/features/types/status';
import type { Document, User } from '@/types';

// Define Comment type since it's not in ./types
export interface Comment {
  id: string;
  text: string;
  author: User;
  createdAt: string;
  attachments?: Document[];
  replies?: Comment[];
}

// Define the UI-specific work request type
export interface WorkRequestDetailView {
  id: string;
  status: WorkRequestStatus;
  client: {
    name: string;
    contact: string;
    email: string;
  };
  location: {
    address: string;
    siteId: string;
  };
  details: {
    workType: string;
    startDate: string;
    endDate: string;
    description: string;
  };
  billing: {
    clientRate: number;
    affiliateRate: number;
  };
  createdAt: string;
  currentOwner: {
    id: string;
    name: string;
    avatar?: string;
    role: string;
  };
  bids?: Array<{
    id: string;
    affiliateId: string;
    affiliateName: string;
    amount: number;
    status: string;
    submittedAt: string;
  }>;
  availableAffiliates?: Array<{
    id: string;
    name: string;
    rating: number;
    completedJobs: number;
  }>;
  shifts: Array<{
    id: string;
    startTime: string;
    endTime: string;
    guardCount: number;
    guardType: string;
    recurring: boolean;
    daysOfWeek?: number[];
  }>;
  documents: {
    request: Document[];
    contract: Document[];
    invoice: Document[];
  };
  comments: Comment[];
  users: User[];
}

// Mock data for the work request detail view
export const mockWorkRequest: WorkRequestDetailView = {
  id: 'WR-001',
  status: 'bidding',
  client: {
    name: 'Acme Corp',
    contact: 'John Doe',
    email: 'john.doe@acme.com',
  },
  location: {
    address: '123 Main St, Seattle, WA 98101',
    siteId: 'SITE-001',
  },
  details: {
    workType: 'Unarmed Security Officer',
    startDate: '04-01-2025',
    endDate: '04-30-2025',
    description: 'Provide security services for the main office building',
  },
  billing: {
    clientRate: 35.0,
    affiliateRate: 25.0,
  },
  createdAt: '2024-03-15T08:00:00Z',
  currentOwner: {
    id: 'USER-001',
    name: 'Jane Smith',
    avatar: '/avatars/jane.jpg',
    role: 'client',
  },
  bids: [
    {
      id: 'BID-001',
      affiliateId: 'AFF-001',
      affiliateName: 'Security Pro Inc',
      amount: 28.0,
      status: 'Pending',
      submittedAt: '2024-03-20T10:00:00Z',
    },
  ],
  availableAffiliates: [
    {
      id: 'AFF-003',
      name: 'Metro Security Services',
      rating: 4.8,
      completedJobs: 156,
    },
  ],
  shifts: [
    {
      id: 'SHIFT-001',
      startTime: '08:00',
      endTime: '16:00',
      guardCount: 2,
      guardType: 'Unarmed',
      recurring: true,
      daysOfWeek: [1, 2, 3, 4, 5],
    },
  ],
  documents: {
    request: [],
    contract: [],
    invoice: [],
  },
  comments: [],
  users: [],
};
