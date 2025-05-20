import {
  WORK_REQUEST_STATUS_OPTIONS,
  type StatusConfig,
  type WorkRequestStatus,
} from '@/lib/common/ds/types/cop/COPWorkRequests';

export type UserRole = 'CLIENT' | 'WORK_COORDINATOR' | 'SENIOR_WORK_COORDINATOR' | 'AFFILIATE_COORDINATOR';

// Helper function to get status configuration
export function getStatusConfig(status: WorkRequestStatus): StatusConfig {
  return WORK_REQUEST_STATUS_OPTIONS[status];
}

// Helper function to get all possible statuses
export function getAllStatuses(): WorkRequestStatus[] {
  return Object.keys(WORK_REQUEST_STATUS_OPTIONS) as WorkRequestStatus[];
}
