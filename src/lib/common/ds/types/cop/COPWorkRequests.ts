/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';
import { keys } from '@/lib/core/common/isEmpty';

export const WorkDurationLabel = {
  Emergency: 'Emergency (Up to 7 days, within 72 hours)',
  Temporary: 'Temporary (Up to 7 days)',
  'Short-term': 'Short-Term (8 to 14 days)',
  'Long-term': 'Long-Term (15+ days with end date)',
  Permanent: 'Permanent (15+ days, no end date)',
};
export const GuardTypeLabel = {
  Unarmed: 'Unarmed',
  Armed: 'Armed',
  Vehicle: 'Vehicle',
  ODO: 'Off Duty Officer (ODO)',
};

export const WORK_REQUEST_STATUS_OPTIONS: Record<WorkRequestStatus, StatusConfig> = {
  draft: {
    label: 'Draft',
    description: 'Work request is being prepared',
    color: '#6B7280', // gray-500
  },
  bidding: {
    label: 'Bidding',
    description: 'Open for bids from affiliates',
    color: '#3B82F6', // blue-500
  },
  bids_received: {
    label: 'Bids Received',
    description: 'Bids have been submitted and are under review',
    color: '#8B5CF6', // violet-500
  },
  pending_contract: {
    label: 'Pending Contract',
    description: 'Contract is being prepared for signing',
    color: '#F59E0B', // amber-500
  },
  active: {
    label: 'Active',
    description: 'Work is in progress',
    color: '#10B981', // emerald-500
  },
  invoicing: {
    label: 'Invoicing',
    description: 'Work completed, preparing invoice',
    color: '#EC4899', // pink-500
  },
  completed: {
    label: 'Completed',
    description: 'Work completed and invoiced',
    color: '#059669', // emerald-600
  },
  cancelled: {
    label: 'Cancelled',
    description: 'Work request was cancelled',
    color: '#EF4444', // red-500
  },
  rejected: {
    label: 'Rejected',
    description: 'Work request was rejected',
    color: '#DC2626', // red-600
  },
  pending_rejection: {
    label: 'Pending Rejection',
    description: 'Work request rejection awaiting approval',
    color: '#F97316', // orange-500
  },
  assigned_to_affiliate: {
    label: 'Assigned to Affiliate',
    description: 'Work request has been assigned to an affiliate',
    color: '#0EA5E9', // sky-500
  },
  assigned_to_affiliate_pending_approval: {
    label: 'Assigned to Affiliate (Pending Approval)',
    description: 'Work request has been assigned to an affiliate awaiting approval',
    color: '#0EA5E9', // sky-500
  },
  approve_bid: {
    label: 'Approve Bid',
    description: 'Approve the bid for the work request',
    color: '#0EA5E9', // sky-500
  },
  accept_bid_from_affiliate: {
    label: 'Accept Bid from Affiliate',
    description: 'Accept the bid from the affiliate',
    color: '#0EA5E9', // sky-500
  },
  agreement_added: {
    label: 'Agreement Added',
    description: 'Agreement has been added to the work request',
    color: '#0EA5E9', // sky-500
  },
};

export type WorkRequestStatus =
  | 'draft'
  | 'bidding'
  | 'bids_received'
  | 'pending_contract'
  | 'active'
  | 'invoicing'
  | 'completed'
  | 'cancelled'
  | 'rejected'
  | 'pending_rejection'
  | 'assigned_to_affiliate'
  | 'assigned_to_affiliate_pending_approval'
  | 'approve_bid'
  | 'accept_bid_from_affiliate'
  | 'agreement_added';

export interface StatusConfig {
  label: string;
  description: string;
  color: string;
}

export type WorkDuration = keyof typeof WorkDurationLabel;

export const WorkDurationOptions: { value: WorkDuration; label: string }[] = keys(WorkDurationLabel).map((key) => ({
  value: key as WorkDuration,
  label: WorkDurationLabel[key],
}));

export type GuardType = keyof typeof GuardTypeLabel;

export const GuardTypeOptions: { value: GuardType; label: string }[] = keys(GuardTypeLabel).map((key) => ({
  value: key as GuardType,
  label: GuardTypeLabel[key],
}));

export interface COPWorkRequests {
  addressLine1?: string | null;
  affiliateBillRate?: number | null;
  affiliateContactEmail?: string | null;
  affiliateContactFirstName?: string | null;
  affiliateContactId?: string | null;
  affiliateContactLastName?: string | null;
  affiliateContactPhoneNumber?: string | null;
  affiliateId?: string | null;
  city?: string | null;
  clientBillRate?: number | null;
  clientContactEmail?: string | null;
  clientContactFirstName?: string | null;
  clientContactId?: string | null;
  clientContactLastName?: string | null;
  clientContactPhoneNumber?: string | null;
  clientId: string;
  clientName?: string | null;
  coordinator?: number | null;
  createdBy: number | null;
  creationDate: ISODateString | null;
  endDate?: ISODateString | null;
  guardTypeId?: GuardType;
  includesHoliday?: boolean;
  instructions?: string;
  lastUpdateDate: ISODateString | null;
  lastUpdatedBy: number | null;
  locationId?: string;
  startDate?: ISODateString;
  stateProvince?: string | null;
  status: WorkRequestStatus;
  storeNumber?: string | null;
  totalGuardsRequired?: number;
  workDuration?: WorkDuration;
  workRequestId: string;
}
