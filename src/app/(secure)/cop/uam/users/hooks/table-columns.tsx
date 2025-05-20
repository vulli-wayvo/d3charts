'use client';

import { useClientSession } from '@/components/core/session-context';
import HeaderCell from '@/components/core/table/header-cell';
import TableCell, { Cell } from '@/components/core/table/table-cell';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef, CellContext } from '@tanstack/react-table';
import { useMemo } from 'react';
import { formatRole } from '../../../utils/formatters';
import { useRowValue } from '@/components/core/hooks/useStoreHooks';
import type { COPMetroOneUserDetailsV } from '@/lib/common/ds/types/cop/COPMetroOneUserDetailsV';
import { Combobox } from '@/components/core/combobox';

export default function useCOPUsersTableColumns(
  store: Store<COPMetroOneUserDetailsV>,
): AccessorKeyColumnDef<COPMetroOneUserDetailsV>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<COPMetroOneUserDetailsV>[] = [
      {
        accessorKey: 'fullName',
        meta: {
          label: 'Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="firstName" title="Name" />;
        },
        cell: (props) => {
          return <NameCell {...props} store={store} />;
        },
      },
      {
        accessorKey: 'email',
        meta: {
          label: 'Metro One Email',
        },
        size: 250,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="email" title="Metro One Email" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="email" {...props} />,
      },
      {
        accessorKey: 'phoneNumber',
        meta: {
          label: 'Contact Phone Number',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="phoneNumber" title="Phone Number" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="phoneNumber" {...props} />,
      },
      {
        accessorKey: 'region',
        meta: {
          label: 'Region',
        },
        size: 150,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="region" title="Region" />;
        },
        cell: (props) => {
          return <TableCell type="Text" attributeCode="region" {...props} />;
        },
      },
      {
        accessorKey: 'roles',
        meta: {
          label: 'Permissions',
        },
        size: 300,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="roles" title="Permissions" />;
        },
        cell: (props) => {
          return <PermissionsCell {...props} store={store} />;
        },
      },
      {
        accessorKey: 'creationDate',
        meta: {
          label: 'Creation Date',
        },
        size: 180,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="creationDate" title="Creation Date" />;
        },
        cell: (props) => {
          return <TableCell type="Date" attributeCode="creationDate" {...props} />;
        },
      },
      {
        accessorKey: 'lastUpdateDate',
        meta: {
          label: 'Last Update',
        },
        size: 180,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Text" store={store} accessorKey="lastUpdateDate" title="Last Update Date" />
          );
        },
        cell: (props) => {
          return <TableCell type="Date" attributeCode="lastUpdateDate" {...props} />;
        },
      },
    ];
    return columns;
  }, [roles, store]);
}

function NameCell(props: CellContext<COPMetroOneUserDetailsV, unknown> & { store: Store<COPMetroOneUserDetailsV> }) {
  const { row, store } = props;
  const firstName = useRowValue(store, row.id, 'firstName');
  const lastName = useRowValue(store, row.id, 'lastName');
  return <div className="ps-2 text-sm">{`${firstName} ${lastName}`}</div>;
}

const regionOptions = [
  {
    value: 'West',
    label: 'West',
  },
  {
    value: 'North East',
    label: 'North East',
  },
  {
    value: 'Central South',
    label: 'Central South',
  },
  {
    value: 'All Regions',
    label: 'All Regions',
  },
];

function RegionCell(props: CellContext<COPMetroOneUserDetailsV, unknown> & { store: Store<COPMetroOneUserDetailsV> }) {
  const { row, store } = props;
  const region = useRowValue(store, row.id, 'region');
  return (
    <Cell attributeCode="region" store={store} rowId={row.id}>
      <Combobox
        options={regionOptions}
        value={region}
        placeholder="Region"
        onSelect={(value: string | null | undefined) => {
          store.setValue('region', value);
        }}
        getLabel={(option) => option.label}
        getValue={(option) => option.value}
      />
    </Cell>
  );
}

function PermissionsCell(
  props: CellContext<COPMetroOneUserDetailsV, unknown> & { store: Store<COPMetroOneUserDetailsV> },
) {
  const { row, store } = props;
  const roles = useRowValue(store, row.id, 'roles');
  if (!roles) return <div className="text-sm">-</div>;

  const formattedRoles = Array.isArray(roles) ? roles : [roles];

  return (
    <div className="flex flex-wrap gap-1.5">
      {[...formattedRoles].sort().map((role) => {
        const { label, color } = formatRole(role);
        return (
          <span
            key={label}
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-medium text-xs ${color}`}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
}
