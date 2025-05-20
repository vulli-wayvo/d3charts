'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell from '@/components/core/table/table-cell';
import type { COPLocations } from '@/lib/common/ds/types/cop/COPLocations';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

export default function useCOPLocationsTableColumns(store: Store<COPLocations>): AccessorKeyColumnDef<COPLocations>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<COPLocations>[] = [
      {
        accessorKey: 'addressLine1',
        meta: {
          label: 'Address Line 1',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="addressLine1" title="Address Line 1" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="addressLine1" {...props} />,
      },
      {
        accessorKey: 'addressLine2',
        meta: {
          label: 'Address Line 2',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="addressLine2" title="Address Line 2" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="addressLine2" {...props} />,
      },
      {
        accessorKey: 'alternateStateCode',
        meta: {
          label: 'Alternate State Code',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Text"
              store={store}
              accessorKey="alternateStateCode"
              title="Alternate State Code"
            />
          );
        },
        cell: (props) => <TableCell type="Text" attributeCode="alternateStateCode" {...props} />,
      },
      {
        accessorKey: 'city',
        meta: {
          label: 'City',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="city" title="City" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="city" {...props} />,
      },
      {
        accessorKey: 'clientId',
        meta: {
          label: 'Client Id',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="clientId" title="Client Id" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="clientId" {...props} />,
      },
      {
        accessorKey: 'isGeofenced',
        meta: {
          label: 'Is Geofenced',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Boolean" store={store} accessorKey="isGeofenced" title="Is Geofenced" />;
        },
        cell: (props) => <TableCell type="Boolean" attributeCode="isGeofenced" {...props} />,
      },
      {
        accessorKey: 'locationId',
        meta: {
          label: 'Location Id',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="locationId" title="Location Id" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="locationId" {...props} />,
      },
      {
        accessorKey: 'region',
        meta: {
          label: 'Region',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="region" title="Region" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="region" {...props} />,
      },
      {
        accessorKey: 'stateProvince',
        meta: {
          label: 'State Province',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="stateProvince" title="State Province" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="stateProvince" {...props} />,
      },
      {
        accessorKey: 'storeNumber',
        meta: {
          label: 'Store Number',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="storeNumber" title="Store Number" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="storeNumber" {...props} />,
      },
      {
        accessorKey: 'tracktikSiteId',
        meta: {
          label: 'Tracktik Site Id',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Text" store={store} accessorKey="tracktikSiteId" title="Tracktik Site Id" />
          );
        },
        cell: (props) => <TableCell type="Text" attributeCode="tracktikSiteId" {...props} />,
      },
      {
        accessorKey: 'ukgSiteId',
        meta: {
          label: 'Ukg Site Id',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="ukgSiteId" title="Ukg Site Id" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="ukgSiteId" {...props} />,
      },
      {
        accessorKey: 'zipPostalCode',
        meta: {
          label: 'Zip Postal Code',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Text" store={store} accessorKey="zipPostalCode" title="Zip Postal Code" />
          );
        },
        cell: (props) => <TableCell type="Text" attributeCode="zipPostalCode" {...props} />,
      },
    ];
    return columns;
  }, [roles, store]);
}
