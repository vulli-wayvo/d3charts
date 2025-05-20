'use client';

import { useClientSession } from '@/components/core/session-context';
import HeaderCell from '@/components/core/table/header-cell';
import TableCell from '@/components/core/table/table-cell';
import { Badge } from '@/components/ui/badge';
import type { UserSessions } from '@/lib/common/ds/types/core/UserSessions';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef, CellContext } from '@tanstack/react-table';
import { format, formatDistanceToNow, isAfter, parseISO } from 'date-fns';
import { useMemo } from 'react';
import { useRow, useRowValue } from '../hooks/useStoreHooks';
import { useCurrentStore } from '../page/RowIdProvider';
import { assertExists } from '../utils/assert';

const getBrowserInfo = (userAgent: string | undefined) => {
  if (!userAgent) return 'Unknown';
  if (userAgent.includes('Chrome')) return 'Chrome';
  if (userAgent.includes('Firefox')) return 'Firefox';
  if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) return 'Safari';
  if (userAgent.includes('Edge')) return 'Edge';
  return 'Other';
};

const getSessionStatus = (session: UserSessions) => {
  const now = new Date();
  const expiresAt = parseISO(session.expiresAt);

  if (session.signedOutAt) {
    return 'signed-out';
  } else if (isAfter(now, expiresAt)) {
    return 'expired';
  } else {
    return 'active';
  }
};

export default function useTableColumns(store: Store<UserSessions>): AccessorKeyColumnDef<UserSessions>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<UserSessions>[] = [
      {
        accessorKey: 'userName',
        meta: {
          label: 'User Name',
        },
        size: 180,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="userName" title="User Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="userName" {...props} />,
      },
      {
        accessorKey: 'status',
        meta: {
          label: 'Status',
        },
        size: 110,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="lastAccessedAt" title="Status" />;
        },
        cell: StatusCell,
      },
      {
        accessorKey: 'expiresAt',
        meta: {
          label: 'Expires At',
        },
        size: 180,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="expiresAt" title="Expires At" />;
        },
        cell: (props) => {
          return <DateToNowCell attributeCode="expiresAt" {...props} />;
        },
      },
      {
        accessorKey: 'signedInAt',
        meta: {
          label: 'Signed In At',
        },
        size: 180,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="signedInAt" title="Signed In At" />;
        },
        cell: (props) => {
          return <DateToNowCell attributeCode="signedInAt" {...props} />;
        },
      },
      {
        accessorKey: 'lastAccessedAt',
        meta: {
          label: 'Last Accessed At',
        },
        size: 180,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Date" store={store} accessorKey="lastAccessedAt" title="Last Accessed At" />
          );
        },
        cell: (props) => {
          return <DateToNowCell attributeCode="lastAccessedAt" {...props} />;
        },
      },
      {
        accessorKey: 'signedOutAt',
        meta: {
          label: 'Signed Out At',
        },
        size: 180,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="signedOutAt" title="Signed Out At" />;
        },
        cell: (props) => {
          return <DateToNowCell attributeCode="signedOutAt" {...props} />;
        },
      },
      {
        accessorKey: 'ipAddress',
        meta: {
          label: 'IP Address',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="ipAddress" title="Ip Address" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="ipAddress" {...props} />,
      },
      {
        accessorKey: 'userAgent',
        meta: {
          label: 'Browser',
        },
        size: 140,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="userAgent" title="User Agent" />;
        },
        cell: UserAgentCell,
      },
    ];
    return columns;
  }, [roles, store]);
}

function UserAgentCell(props: CellContext<UserSessions, unknown>) {
  const { row } = props;
  const store = useCurrentStore<UserSessions>();
  assertExists(store);
  const userAgent = useRowValue(store, row.id, 'userAgent');

  const browser = getBrowserInfo(userAgent);
  return (
    <Badge variant="outline" data-tip={userAgent}>
      {browser}
    </Badge>
  );
}

function DateToNowCell(props: CellContext<UserSessions, unknown> & { attributeCode: string }) {
  const { row, attributeCode } = props;
  const store = useCurrentStore<UserSessions>();
  assertExists(store);
  const value = useRowValue(store, row.id, attributeCode as keyof UserSessions);
  return (
    typeof value === 'string' && (
      <div>
        {format(parseISO(value), 'MMM d, h:mm a')}
        <div className="text-muted-foreground text-xs">{formatDistanceToNow(parseISO(value), { addSuffix: true })}</div>
      </div>
    )
  );
}

function StatusCell() {
  const store = useCurrentStore<UserSessions>();
  assertExists(store);
  const sessionRow = useRow(store) as UserSessions;

  const status = getSessionStatus(sessionRow);
  return (
    <Badge
      variant={status === 'active' ? 'default' : status === 'expired' ? 'secondary' : 'outline'}
      className={
        status === 'active'
          ? 'bg-green-500 hover:bg-green-600'
          : status === 'expired'
            ? 'bg-amber-500 hover:bg-amber-600'
            : 'bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400'
      }
    >
      {status === 'active' ? 'Active' : status === 'expired' ? 'Expired' : 'Signed Out'}
    </Badge>
  );
}
