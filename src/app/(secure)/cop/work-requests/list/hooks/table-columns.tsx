'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell, { Cell } from '@/components/core/table/table-cell';
import type { COPWorkRequests, WorkRequestStatus } from '@/lib/common/ds/types/cop/COPWorkRequests';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef, CellContext } from '@tanstack/react-table';
import { useMemo } from 'react';
import { useCurrentStore } from '@/components/core/page/RowIdProvider';
import { assertExists } from '@/components/core/utils/assert';
import { useRow, useRowValue } from '@/components/core/hooks/useStoreHooks';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { StatusBadge } from '../../client/status-badge';

function IDCell(props: CellContext<COPWorkRequests, unknown>) {
  const { row } = props;
  const store = useCurrentStore<COPWorkRequests>();
  assertExists(store);
  const id = useRowValue(store, row.id, 'workRequestId');
  const status = useRowValue(store, row.id, 'status');

  return (
    <Cell attributeCode="workRequestId" store={store} rowId={row.id}>
      <Link
        className="truncate px-2 text-blue-500 hover:underline"
        href={`/cop/work-requests/${status === 'draft' ? 'create' : 'edit'}/${id}`}
      >
        {id}
      </Link>
      <ExternalLink className="ml-1 h-3 w-3 shrink-0" />
    </Cell>
  );
}

function StatusCell(props: CellContext<COPWorkRequests, unknown>) {
  const { row } = props;
  const store = useCurrentStore<COPWorkRequests>();
  assertExists(store);
  const status = useRowValue(store, row.id, 'status');

  return (
    <Cell attributeCode="status" store={store} rowId={row.id}>
      <StatusBadge status={status as WorkRequestStatus} />
    </Cell>
  );
}

function LocationCell(props: CellContext<COPWorkRequests, unknown>) {
  const { row } = props;
  const store = useCurrentStore<COPWorkRequests>();
  assertExists(store);
  const requestRow = useRow(store);
  assertExists(requestRow, 'Request row is required');

  return (
    <Cell attributeCode="status" store={store} rowId={row.id} className="flex flex-col items-start justify-center">
      <span className="font-medium text-sm">
        {requestRow.storeNumber} - {requestRow.addressLine1}
      </span>
      <span className="text-sm">
        {requestRow.city} {requestRow.stateProvince}
      </span>
    </Cell>
  );
}

export default function useCOPWorkRequestsTableColumns(
  store: Store<COPWorkRequests>,
): AccessorKeyColumnDef<COPWorkRequests>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<COPWorkRequests>[] = [
      {
        accessorKey: 'workRequestId',
        meta: {
          label: 'Work Request Id',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Text" store={store} accessorKey="workRequestId" title="Work Request Id" />
          );
        },
        cell: (props) => <IDCell {...props} />,
      },
      {
        accessorKey: 'status',
        meta: {
          label: 'Status',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="status" title="Status" />;
        },
        cell: (props) => <StatusCell {...props} />,
      },
      {
        accessorKey: 'location',
        meta: {
          label: 'Location',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="location" title="Location" />;
        },
        cell: (props) => <LocationCell {...props} />,
      },
      {
        accessorKey: 'workDuration',
        meta: {
          label: 'Work Duration',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="workDuration" title="Work Duration" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="workDuration" {...props} />,
      },
      {
        accessorKey: 'guardTypeId',
        meta: {
          label: 'Guard Type',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="guardTypeId" title="Guard Type Id" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="guardTypeId" {...props} />,
      },
      {
        accessorKey: 'startDate',
        meta: {
          label: 'Start Date',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="startDate" title="Start Date" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="startDate" {...props} />,
      },
      {
        accessorKey: 'endDate',
        meta: {
          label: 'End Date',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="endDate" title="End Date" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="endDate" {...props} />,
      },
    ];
    return columns;
  }, [roles, store]);
}
