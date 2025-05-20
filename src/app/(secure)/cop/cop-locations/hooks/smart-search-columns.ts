'use client';

import type { Column } from '@/components/core/smart-search/types';
import { useClientSession } from '@/components/core/session-context';
import type { COPLocations } from '@/lib/common/ds/types/cop/COPLocations';
import { useMemo } from 'react';

export default function useSmartSearchColumns(): Column<COPLocations>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: Column<COPLocations>[] = [
      {
        key: 'addressLine1',
        label: 'Address Line 1',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'addressLine2',
        label: 'Address Line 2',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'alternateStateCode',
        label: 'Alternate State Code',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'city',
        label: 'City',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'clientId',
        label: 'Client Id',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'createdBy',
        label: 'Created By',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'creationDate',
        label: 'Creation Date',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'isGeofenced',
        label: 'Is Geofenced',
        type: 'Boolean',
        defaultOperator: 'istrue',
      },
      {
        key: 'lastUpdateDate',
        label: 'Last Update Date',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'lastUpdatedBy',
        label: 'Last Updated By',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'locationId',
        label: 'Location Id',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'region',
        label: 'Region',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'stateProvince',
        label: 'State Province',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'storeNumber',
        label: 'Store Number',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'tracktikSiteId',
        label: 'Tracktik Site Id',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'ukgSiteId',
        label: 'Ukg Site Id',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'zipPostalCode',
        label: 'Zip Postal Code',
        type: 'Text',
        defaultOperator: 'is',
      },
    ];
    return columns;
  }, [roles]);
}
