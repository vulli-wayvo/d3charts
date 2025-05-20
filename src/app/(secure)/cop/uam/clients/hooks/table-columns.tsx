'use client';

import { useClientSession } from '@/components/core/session-context';
import HeaderCell from '@/components/core/table/header-cell';
import TableCell from '@/components/core/table/table-cell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { COPClients } from '@/lib/common/ds/types/cop/COPClients';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef, CellContext } from '@tanstack/react-table';
import { Contact, MapIcon } from 'lucide-react';
import { useMemo } from 'react';
import { formatAccountStatus } from '../../../utils/formatters';
import { useRowValue } from '@/components/core/hooks/useStoreHooks';

export default function useCOPClientsTableColumns(store: Store<COPClients>): AccessorKeyColumnDef<COPClients>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<COPClients>[] = [
      {
        accessorKey: 'clientName',
        meta: {
          label: 'Client Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="clientName" title="Client Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="clientName" {...props} />,
      },
      {
        accessorKey: 'ukgName',
        meta: {
          label: 'UKG Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="ukgName" title="UKG Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="ukgName" {...props} />,
      },
      {
        accessorKey: 'contacts',
        meta: {
          label: 'Contacts',
        },
        size: 150,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="contacts" title="Contacts" />;
        },
        cell: () => {
          return (
            <div className="flex items-center gap-8">
              <Button variant="ghost" size="icon" className="h-12 w-12 ps-4">
                <Badge className="flex items-center gap-1 bg-green-500 text-white">
                  <Contact className="h-3 w-3" />3
                </Badge>
              </Button>
            </div>
          );
        },
      },
      {
        accessorKey: 'accountStatus',
        meta: {
          label: 'Status',
        },
        size: 120,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="accountStatus" title="Status" />;
        },
        cell: (props) => <StatusCell {...props} store={store} />,
      },
      {
        accessorKey: 'creationDate',
        meta: {
          label: 'Creation Date',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="creationDate" title="Creation Date" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="creationDate" {...props} />,
      },
      {
        accessorKey: 'deactivationDate',
        meta: {
          label: 'Deactivation Date',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Date" store={store} accessorKey="deactivationDate" title="Deactivation Date" />
          );
        },
        cell: (props) => <TableCell type="Date" attributeCode="deactivationDate" {...props} />,
      },
      {
        accessorKey: 'reactivationDate',
        meta: {
          label: 'Reactivation Date',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Date" store={store} accessorKey="reactivationDate" title="Reactivation Date" />
          );
        },
        cell: (props) => <TableCell type="Date" attributeCode="reactivationDate" {...props} />,
      },
      {
        accessorKey: 'locations',
        meta: {
          label: 'Locations',
        },
        size: 150,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="locations" title="Locations" />;
        },
        cell: () => {
          return (
            <div className="flex items-center gap-8">
              <Button variant="ghost" size="icon" className="h-12 w-12 ps-4">
                <Badge className="flex items-center gap-1 bg-blue-500 text-white">
                  <MapIcon className="h-3 w-3" />2
                </Badge>
              </Button>
            </div>
          );
        },
      },
    ];
    return columns;
  }, [roles, store]);
}

function StatusCell(props: CellContext<COPClients, unknown> & { store: Store<COPClients> }) {
  const { row, store } = props;
  const status = useRowValue(store, row.id, 'accountStatus') ?? 'Unknown';
  const { label, color } = formatAccountStatus(status);
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-medium text-xs ${color}`}>
      {label}
    </span>
  );
}
