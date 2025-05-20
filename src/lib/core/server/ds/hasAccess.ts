/* Copyright (c) 2024-present Wayvo Corp. */

import type { DataSource } from '@/lib/core/common/ds/types/DataSource';
import type { Session } from 'next-auth';

export async function hasAccess<T extends object>(
  ds: DataSource<T>,
  session: Session,
  accessType: 'Query' | 'Update' | 'Insert' | 'Delete' | 'Export' | 'Audit',
): Promise<boolean> {
  if (ds.access?.length === 0) {
    return false;
  }
  return ds.access.some((a) => {
    if (!session.user.roles.includes(a.roleCode)) {
      return false;
    }
    switch (accessType) {
      case 'Query':
        return a.query;
      case 'Update':
        return a.update;
      case 'Insert':
        return a.insert;
      case 'Delete':
        return a.delete;
      case 'Export':
        return a.export;
      case 'Audit':
        return a.audit;
    }
  });
}
