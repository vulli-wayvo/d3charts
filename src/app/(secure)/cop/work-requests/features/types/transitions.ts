import type { WorkRequestStatus, UserRole } from './status';

export type TransitionRequirement = {
  type: 'status' | 'ownership' | 'coordinator';
  validator: (workRequest: any, userRole: UserRole) => boolean;
  errorMessage: string;
};

export type TransitionConfig = {
  from: WorkRequestStatus;
  to: WorkRequestStatus;
  allowedRoles: UserRole[];
  requirements?: TransitionRequirement[];
  hooks?: {
    before?: (workRequest: any) => Promise<void>;
    after?: (workRequest: any) => Promise<void>;
  };
};

export type TransitionResult = {
  success: boolean;
  error?: string;
  newStatus?: WorkRequestStatus;
};

export const validTransitions: TransitionConfig[] = [
  {
    from: 'draft',
    to: 'bidding',
    allowedRoles: ['CLIENT', 'WORK_COORDINATOR'],
  },
  {
    from: 'bidding',
    to: 'bids_received',
    allowedRoles: ['WORK_COORDINATOR', 'AFFILIATE_COORDINATOR'],
    requirements: [
      {
        type: 'status',
        validator: (workRequest) => workRequest.bids && workRequest.bids.length > 0,
        errorMessage: 'No bids have been submitted yet',
      },
    ],
  },
  {
    from: 'bids_received',
    to: 'pending_contract',
    allowedRoles: ['WORK_COORDINATOR'],
    requirements: [
      {
        type: 'coordinator',
        validator: (_, userRole) => userRole === 'WORK_COORDINATOR',
        errorMessage: 'Only Metro One coordinators can move to pending contract',
      },
    ],
  },
  // {
  //   from: "pending_contract",
  //   to: "agreement_added",
  //   allowedRoles: ["WORK_COORDINATOR"],
  //   requirements: [
  //     {
  //       type: "status",
  //       validator: (workRequest) => workRequest.agreement,
  //       errorMessage: "Agreement must be added before activating",
  //     },
  //   ],
  // },
  {
    from: 'active',
    to: 'invoicing',
    allowedRoles: ['WORK_COORDINATOR', 'AFFILIATE_COORDINATOR'],
    requirements: [
      {
        type: 'coordinator',
        validator: (_, userRole) => userRole === 'WORK_COORDINATOR',
        errorMessage: 'Only Metro One coordinators can move to invoicing',
      },
    ],
  },
  {
    from: 'invoicing',
    to: 'completed',
    allowedRoles: ['WORK_COORDINATOR', 'AFFILIATE_COORDINATOR'],
    requirements: [
      {
        type: 'coordinator',
        validator: (_, userRole) => userRole === 'WORK_COORDINATOR',
        errorMessage: 'Only Metro One coordinators can complete the work request',
      },
    ],
  },
  {
    from: 'bidding',
    to: 'cancelled',
    allowedRoles: ['CLIENT'],
  },
  {
    from: 'bids_received',
    to: 'cancelled',
    allowedRoles: ['CLIENT', 'WORK_COORDINATOR'],
  },
  {
    from: 'pending_contract',
    to: 'cancelled',
    allowedRoles: ['CLIENT', 'WORK_COORDINATOR'],
  },
  {
    from: 'active',
    to: 'cancelled',
    allowedRoles: ['CLIENT', 'WORK_COORDINATOR'],
  },
  {
    from: 'bidding',
    to: 'rejected',
    allowedRoles: ['WORK_COORDINATOR'],
    requirements: [
      {
        type: 'coordinator',
        validator: (_, userRole) => userRole === 'WORK_COORDINATOR',
        errorMessage: 'Only Metro One coordinators can reject work requests',
      },
    ],
  },
  {
    from: 'bids_received',
    to: 'rejected',
    allowedRoles: ['WORK_COORDINATOR'],
    requirements: [
      {
        type: 'coordinator',
        validator: (_, userRole) => userRole === 'WORK_COORDINATOR',
        errorMessage: 'Only Metro One coordinators can reject work requests',
      },
    ],
  },
  {
    from: 'bidding',
    to: 'pending_rejection',
    allowedRoles: ['WORK_COORDINATOR'],
    requirements: [
      {
        type: 'coordinator',
        validator: (_, userRole) => userRole === 'WORK_COORDINATOR',
        errorMessage: 'Only Work Coordinators can initiate rejection',
      },
    ],
  },
  {
    from: 'pending_rejection',
    to: 'rejected',
    allowedRoles: ['SENIOR_WORK_COORDINATOR'],
    requirements: [
      {
        type: 'coordinator',
        validator: (_, userRole) => userRole === 'SENIOR_WORK_COORDINATOR',
        errorMessage: 'Only Senior Work Coordinators can approve rejection',
      },
    ],
  },
  {
    from: 'pending_rejection',
    to: 'bidding',
    allowedRoles: ['SENIOR_WORK_COORDINATOR'],
    requirements: [
      {
        type: 'coordinator',
        validator: (_, userRole) => userRole === 'SENIOR_WORK_COORDINATOR',
        errorMessage: 'Only Senior Work Coordinators can reject the rejection request',
      },
    ],
  },
  {
    from: 'bidding',
    to: 'assigned_to_affiliate_pending_approval',
    allowedRoles: ['WORK_COORDINATOR'],
    requirements: [
      {
        type: 'coordinator',
        validator: (_, userRole) => userRole === 'WORK_COORDINATOR',
        errorMessage: 'Only Work Coordinators can assign to AFFILIATE_COORDINATORs',
      },
    ],
  },
  {
    from: 'assigned_to_affiliate_pending_approval',
    to: 'assigned_to_affiliate',
    allowedRoles: ['SENIOR_WORK_COORDINATOR'],
    requirements: [
      {
        type: 'coordinator',
        validator: (_, userRole) => userRole === 'SENIOR_WORK_COORDINATOR',
        errorMessage: 'Only Senior Work Coordinators can approve the assignment to an AFFILIATE_COORDINATOR',
      },
    ],
  },
  {
    from: 'assigned_to_affiliate_pending_approval',
    to: 'rejected',
    allowedRoles: ['SENIOR_WORK_COORDINATOR'],
    requirements: [
      {
        type: 'coordinator',
        validator: (_, userRole) => userRole === 'SENIOR_WORK_COORDINATOR',
        errorMessage: 'Only Senior Work Coordinators can reject the assignment to an AFFILIATE_COORDINATOR',
      },
    ],
  },
  {
    from: 'agreement_added',
    to: 'active',
    allowedRoles: ['SENIOR_WORK_COORDINATOR', 'AFFILIATE_COORDINATOR'],
    requirements: [
      {
        type: 'coordinator',
        validator: (_, userRole) => userRole === 'SENIOR_WORK_COORDINATOR',
        errorMessage: 'Only Senior Work Coordinators can move to active after verifying cost center creation',
      },
    ],
  },
  {
    from: 'assigned_to_affiliate',
    to: 'approve_bid',
    allowedRoles: ['WORK_COORDINATOR'],
    requirements: [
      {
        type: 'status',
        validator: (workRequest) => workRequest.bids && workRequest.bids.length > 0,
        errorMessage: 'No bids have been submitted yet',
      },
    ],
  },
  {
    from: 'assigned_to_affiliate',
    to: 'rejected',
    allowedRoles: ['AFFILIATE_COORDINATOR'],
  },

  {
    from: 'rejected',
    to: 'bidding',
    allowedRoles: ['WORK_COORDINATOR'],
    requirements: [
      {
        type: 'coordinator',
        validator: (_, userRole) => userRole === 'WORK_COORDINATOR',
        errorMessage: 'Only Work Coordinators can move to bidding',
      },
    ],
  },
];

export function isValidTransition(
  currentStatus: WorkRequestStatus,
  newStatus: WorkRequestStatus,
  userRole: UserRole,
): boolean {
  return validTransitions.some(
    (transition) =>
      transition.from === currentStatus && transition.to === newStatus && transition.allowedRoles.includes(userRole),
  );
}

export function getAvailableTransitions(currentStatus: WorkRequestStatus, userRole: UserRole): WorkRequestStatus[] {
  return validTransitions
    .filter((transition) => transition.from === currentStatus && transition.allowedRoles.includes(userRole))
    .map((transition) => transition.to);
}
