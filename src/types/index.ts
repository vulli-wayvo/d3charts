// User Types
export type UserRole = 'CLIENT' | 'WORK_COORDINATOR' | 'SENIOR_WORK_COORDINATOR' | 'AFFILIATE_COORDINATOR';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  company: string;
  avatar?: string;
  region?: string;
}

// Location Types
export interface Location {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

// Guard Types
export interface GuardType {
  id: string;
  name: string;
  description: string;
  hourlyRate: number;
  qualifications: string[];
}

// Work Request Status and Colors (from Section 2.4)
export const WorkRequestStatusColors = {
  BIDDING: '#FFC107',
  PENDING_CONTRACT: '#2196F3',
  PEND_COST_CENTER: '#9C27B0',
  ACTIVE: '#4CAF50',
  INVOICING: '#FF9800',
  COMPLETED: '#9E9E9E',
  REJECTED: '#F44336',
  CANCELLED: '#795548',
  PENDING_COST_CENTER: '#9C27B0',
  DRAFT: '#9E9E9E',
} as const;

export type WorkRequestStatus = keyof typeof WorkRequestStatusColors;

export interface Shift {
  id: string;
  startTime: string;
  endTime: string;
  guardCount: number;
  guardType: string;
  recurring: boolean;
  daysOfWeek?: number[]; // 0-6 for Sunday-Saturday
}

export interface WorkRequest {
  id: string;
  clientId: string;
  status: WorkRequestStatus;
  location: Location;
  startDate: string;
  endDate: string;
  shifts: Shift[];
  guardType: GuardType;
  postOrders?: string;
  supportingDocuments?: Document[];
  createdAt: string;
  updatedAt: string;
  currentOwner: string; // userId
  estimatedTotalHours: number;
  estimatedTotalCost: number;
}

// Bid Types
export type BidStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'MODIFIED';

export interface Bid {
  id: string;
  workRequestId: string;
  affiliateId?: string;
  billRate: number;
  clientRate: number;
  status: BidStatus;
  submittedAt: string;
  responseAt?: string;
  notes?: string;
  proposedGuards?: {
    guardId: string;
    name: string;
    qualifications: string[];
  }[];
}

// Document Types
export interface Document {
  id: string;
  name: string;
  type: 'REQUEST' | 'CONTRACT' | 'INVOICE';
  url: string;
  uploadedBy: string;
  uploadedAt: string;
}

// Activity Types
export interface Activity {
  id: string;
  type: 'STATUS_CHANGE' | 'BID_RECEIVED' | 'BID_RESPONSE' | 'COMMENT' | 'DOCUMENT_UPLOAD';
  workRequestId: string;
  userId: string;
  description: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

// Dashboard Types
export interface WorkRequestStatistics {
  activeRequests: number;
  pendingBids: number;
  completedRequests: number;
  rejectedRequests: number;
}

// Client Interface Types
export interface ClientDashboardProps {
  statistics: WorkRequestStatistics;
  recentActivities: Activity[];
  upcomingWork: WorkRequest[];
}

export interface WorkRequestFormData {
  locationType: 'existing' | 'new';
  location: Location | null;
  newLocation?: Omit<Location, 'id'>;
  guardType: GuardType | null;
  startDate: string;
  endDate: string;
  shifts: Omit<Shift, 'id'>[];
  postOrders?: string;
  supportingDocuments?: File[];
}

export interface BidReviewData {
  bid: Bid;
  workRequest: WorkRequest;
  affiliate?: User;
}
