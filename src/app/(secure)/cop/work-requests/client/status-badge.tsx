// src/components/ui/status-badge.tsx
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cva } from 'class-variance-authority';
import type { WorkRequestStatus } from '@/lib/common/ds/types/cop/COPWorkRequests';

interface StatusBadgeProps {
  status: WorkRequestStatus;
}

const statusLabels: Record<WorkRequestStatus, string> = {
  draft: 'Draft',
  bidding: 'Bidding',
  bids_received: 'Bids Received',
  pending_contract: 'Pending Contract',
  active: 'Active',
  invoicing: 'Invoicing',
  completed: 'Completed',
  cancelled: 'Cancelled',
  rejected: 'Rejected',
  pending_rejection: 'Pending Rejection',
  assigned_to_affiliate: 'Assigned to Affiliate',
  approve_bid: 'Approve Bid',
  assigned_to_affiliate_pending_approval: 'Assigned to Affiliate Pending Approval',
  accept_bid_from_affiliate: 'Accept Bid from Affiliate',
  agreement_added: 'Agreement Added',
};

const statusBadgeVariants = cva('', {
  variants: {
    status: {
      draft: 'bg-[var(--default)]/20 text-[var(--default)] hover:bg-[var(--default)]/20',
      bidding: 'bg-[var(--warning)]/20 text-[var(--warning)] hover:bg-[var(--warning)]/20',
      bids_received: 'bg-[var(--info)]/20 text-[var(--info)] hover:bg-[var(--info)]/20',
      pending_contract: 'bg-[var(--info)]/20 text-[var(--info)] hover:bg-[var(--info)]/20',
      active: 'bg-[var(--success)]/20 text-[var(--success)] hover:bg-[var(--success)]/20',
      invoicing: 'bg-green-500 text-accent',
      completed: 'bg-[var(--primary)]/20 text-[var(--primary)] hover:bg-[var(--primary)]/20',
      cancelled: 'bg-[var(--destructive)]/20 text-[var(--destructive)] hover:bg-[var(--destructive)]/20',
      rejected: 'bg-[var(--destructive)]/20 text-[var(--destructive)] hover:bg-[var(--destructive)]/20',
      pending_rejection: 'bg-[var(--warning)]/20 text-[var(--warning)] hover:bg-[var(--warning)]/20',
      assigned_to_affiliate: 'bg-[var(--info)]/20 text-[var(--info)] hover:bg-[var(--info)]/20',
      approval_pending: 'bg-[var(--info)]/20 text-[var(--info)] hover:bg-[var(--info)]/20',
      assigned_to_affiliate_pending_approval: 'bg-[var(--info)]/20 text-[var(--info)] hover:bg-[var(--info)]/20',
      approve_bid: 'bg-[var(--info)]/20 text-[var(--info)] hover:bg-[var(--info)]/20',
      accept_bid_from_affiliate: 'bg-[var(--info)]/20 text-[var(--info)] hover:bg-[var(--info)]/20',
      agreement_added: 'bg-[var(--info)]/20 text-[var(--info)] hover:bg-[var(--info)]/20',
    },
  },
  defaultVariants: {
    status: 'draft',
  },
});

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Badge variant="outline" className={statusBadgeVariants({ status })}>
      {statusLabels[status] ?? status}
    </Badge>
  );
}
