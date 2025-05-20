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

export type UserRole =
  | 'CLIENT'
  | 'WORK_COORDINATOR'
  | 'SENIOR_WORK_COORDINATOR'
  | 'AFFILIATE_COORDINATOR'
  | 'AFFILIATE';

export interface StatusConfig {
  label: string;
  description: string;
  color: string;
}

export const statusConfigs: Record<WorkRequestStatus, StatusConfig> = {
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

// Helper function to get status configuration
export function getStatusConfig(status: WorkRequestStatus): StatusConfig {
  return statusConfigs[status];
}

// Helper function to get all possible statuses
export function getAllStatuses(): WorkRequestStatus[] {
  return Object.keys(statusConfigs) as WorkRequestStatus[];
}
