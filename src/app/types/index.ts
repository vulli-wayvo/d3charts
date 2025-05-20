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

export interface Shift {
  id: string;
  startTime: string;
  endTime: string;
  guardCount: number;
  guardType: string;
  recurring: boolean;
  daysOfWeek?: number[]; // 0-6 for Sunday-Saturday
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
