import type { UserRole, WorkRequestStatus } from './status';

export type Permission =
  | 'view_client_rate'
  | 'view_affiliate_rate'
  | 'edit_work_request'
  | 'cancel_request'
  | 'submit_bid'
  | 'accept_reject_bid'
  | 'attach_docusign'
  | 'submit_invoice'
  | 'view_system_ids'
  | 'view_external_systems'
  | 'add_comments';

export type PermissionCondition = {
  status?: WorkRequestStatus[];
  ownershipRequired?: boolean;
  requiresCoordinator?: boolean;
};

export type PermissionConfig = {
  allowed: boolean;
  conditions?: PermissionCondition;
};

export type RolePermissions = Record<Permission, PermissionConfig>;

export type PermissionMatrix = Record<UserRole, RolePermissions>;

// Define the permission matrix
export const permissionMatrix: PermissionMatrix = {
  CLIENT: {
    view_client_rate: { allowed: true },
    view_affiliate_rate: { allowed: false },
    edit_work_request: {
      allowed: true,
      conditions: { status: ['bidding'] },
    },
    cancel_request: {
      allowed: true,
      conditions: {
        status: ['bidding', 'pending_contract', 'active'],
      },
    },
    submit_bid: { allowed: false },
    accept_reject_bid: {
      allowed: true,
      conditions: { status: ['bidding'] },
    },
    attach_docusign: { allowed: false },
    submit_invoice: { allowed: false },
    view_system_ids: { allowed: false },
    view_external_systems: { allowed: false },
    add_comments: { allowed: true },
  },
  AFFILIATE: {
    view_client_rate: { allowed: false },
    view_affiliate_rate: { allowed: true },
    edit_work_request: { allowed: false },
    cancel_request: { allowed: false },
    submit_bid: {
      allowed: true,
      conditions: {
        status: ['assigned_to_affiliate'],
        ownershipRequired: true,
      },
    },
    accept_reject_bid: {
      allowed: true,
      conditions: {
        status: ['assigned_to_affiliate'],
        ownershipRequired: true,
      },
    },
    attach_docusign: { allowed: false },
    submit_invoice: {
      allowed: true,
      conditions: {
        status: ['active', 'invoicing'],
        ownershipRequired: true,
      },
    },
    view_system_ids: { allowed: false },
    view_external_systems: { allowed: false },
    add_comments: {
      allowed: true,
      conditions: { ownershipRequired: true },
    },
  },
  WORK_COORDINATOR: {
    view_client_rate: { allowed: true },
    view_affiliate_rate: { allowed: true },
    edit_work_request: {
      allowed: true,
      conditions: {
        requiresCoordinator: true,
        status: ['bidding', 'pending_contract', 'active', 'invoicing'],
      },
    },
    cancel_request: {
      allowed: true,
      conditions: {
        requiresCoordinator: true,
        status: ['bidding', 'pending_contract', 'active'],
      },
    },
    submit_bid: {
      allowed: true,
      conditions: {
        requiresCoordinator: true,
        status: ['bidding'],
      },
    },
    accept_reject_bid: { allowed: false },
    attach_docusign: {
      allowed: true,
      conditions: {
        requiresCoordinator: true,
        status: ['pending_contract'],
      },
    },
    submit_invoice: {
      allowed: true,
      conditions: {
        requiresCoordinator: true,
        status: ['active', 'invoicing'],
      },
    },
    view_system_ids: {
      allowed: true,
      conditions: { requiresCoordinator: true },
    },
    view_external_systems: {
      allowed: true,
      conditions: { requiresCoordinator: true },
    },
    add_comments: { allowed: true },
  },
  SENIOR_WORK_COORDINATOR: {
    view_client_rate: { allowed: true },
    view_affiliate_rate: { allowed: true },
    edit_work_request: { allowed: true },
    cancel_request: { allowed: true },
    submit_bid: { allowed: true },
    accept_reject_bid: { allowed: true },
    attach_docusign: { allowed: true },
    submit_invoice: { allowed: true },
    view_system_ids: { allowed: true },
    view_external_systems: { allowed: true },
    add_comments: { allowed: true },
  },
  AFFILIATE_COORDINATOR: {
    view_client_rate: { allowed: true },
    view_affiliate_rate: { allowed: true },
    edit_work_request: { allowed: true },
    cancel_request: { allowed: true },
    submit_bid: { allowed: true },
    accept_reject_bid: { allowed: true },
    attach_docusign: { allowed: true },
    submit_invoice: { allowed: true },
    view_system_ids: { allowed: true },
    view_external_systems: { allowed: true },
    add_comments: { allowed: true },
  },
};
