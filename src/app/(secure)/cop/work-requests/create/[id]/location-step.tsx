// src/app/work-requests/create/location-step.tsx
'use client';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {} from '@/components/ui/select';
import {} from '@/components/ui/form';
import { useProxy } from 'valtio/utils';
import {
  useCOPLocationsLOVStore,
  useAddCOPLocationsStore,
  useAddCOPWorkRequestsStore,
  useCOPClientsLOVStore,
  useCOPContactsLOVStore,
} from '../../hooks/use-store';
import { AsyncComboboxInput } from '@/components/core/page/fields';
import { Label } from '@/components/ui/label';
import { useEffect } from 'react';
import { NewLocationForm } from './new-location-form';
import { useCurrentRow } from '@/components/core/hooks/useStoreHooks';
import { useClientSessionSnapshot, userSessionState } from '@/components/core/session-provider';
import { getOrCreateGlobalState } from '@/lib/core/client/state';
import { assertExists } from '@/components/core/utils/assert';
import type { COPClients } from '@/lib/common/ds/types/cop/COPClients';
import type { DBRow } from '@/lib/core/common/ds/types/filter';
import type { COPLocations } from '@/lib/common/ds/types/cop/COPLocations';
import type { COPContacts } from '@/lib/common/ds/types/cop/COPContacts';

const workRequestState = getOrCreateGlobalState<{ locationType: 'existing' | 'new' }>('workRequestState', () => ({
  locationType: 'existing',
}));

export function useWorkRequestGlobalState() {
  return useProxy(workRequestState);
}

export function LocationStep() {
  const locationStore = useAddCOPLocationsStore();
  const editWorkRequestStore = useAddCOPWorkRequestsStore();
  const row = useCurrentRow(editWorkRequestStore);
  const state = useWorkRequestGlobalState();
  assertExists(row, 'Row is required');
  const rowId = editWorkRequestStore.rowId(row);
  useEffect(() => {
    if (row.locationId) {
      workRequestState.locationType = 'existing';
    } else {
      workRequestState.locationType = 'new';
      const locationRow = locationStore.currentRow();
      if (!locationRow || locationStore.isCurrentRowFromDB()) {
        locationStore.clear();
        locationStore.createNew({
          partialRecord: {
            region: 'West',
            locationStatus: 'Draft',
          },
        });
      }
    }
  }, [row.locationId, locationStore]);

  return (
    <div className="grid gap-4 py-4">
      <ChooseClient />
      <ChooseClientContact />
      <RadioGroup
        onValueChange={(value) => {
          state.locationType = value as 'existing' | 'new';
          if (value === 'new') {
            editWorkRequestStore.updateRow(rowId, {
              locationId: undefined,
              addressLine1: undefined,
              city: undefined,
              stateProvince: undefined,
              storeNumber: undefined,
            });
          }
        }}
        value={state.locationType}
        className="flex space-x-4"
      >
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="existing" id="existing" />
          <Label htmlFor="existing">Existing Location</Label>
        </div>
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="new" id="new" />
          <Label htmlFor="new">New Location</Label>
        </div>
      </RadioGroup>
      {state.locationType === 'existing' ? <ChooseLocation /> : <NewLocationForm store={locationStore} />}
    </div>
  );
}

function ChooseLocation() {
  const locationsLOVStore = useCOPLocationsLOVStore();
  const editWorkRequestStore = useAddCOPWorkRequestsStore();
  const workRequestRow = useCurrentRow(editWorkRequestStore);
  assertExists(workRequestRow, 'Row is required');

  return (
    <AsyncComboboxInput
      label="Location"
      labelOnTop
      value={workRequestRow?.locationId}
      getOptions={async (filter) => {
        await locationsLOVStore.executeQuery({
          query: {
            filter: [
              {
                anyof: [
                  {
                    storeNumber: { like: filter, ignoreCase: true },
                  },
                  {
                    addressLine1: { like: filter, ignoreCase: true },
                  },
                  {
                    city: { like: filter, ignoreCase: true },
                  },
                ],
              },
            ],
          },
        });
        return locationsLOVStore.dbList();
      }}
      getLabel={(option) => `${option.storeNumber} - ${option.addressLine1}, ${option.city}, ${option.stateProvince}`}
      getValue={(option) => option.locationId}
      onSelect={(value, option) => {
        editWorkRequestStore.setValue('locationId', value);
        editWorkRequestStore.setValue('addressLine1', option?.addressLine1);
        editWorkRequestStore.setValue('city', option?.city);
        editWorkRequestStore.setValue('stateProvince', option?.stateProvince);
        editWorkRequestStore.setValue('storeNumber', option?.storeNumber);
      }}
      minSearchLength={1}
      getOptionForValue={async (locationId) => {
        if (workRequestRow?.addressLine1 && workRequestRow?.locationId === locationId) {
          return {
            locationId,
            addressLine1: workRequestRow.addressLine1,
            city: workRequestRow.city,
            stateProvince: workRequestRow.stateProvince,
            storeNumber: workRequestRow.storeNumber,
          } as Readonly<DBRow<COPLocations>>;
        }
        const rows = locationsLOVStore.dbList();
        let locationRow = rows.find((r) => r.locationId === locationId);
        if (!locationRow) {
          await locationsLOVStore.executeQuery({
            query: {
              data: {
                locationId,
              },
            },
          });
          locationRow = locationsLOVStore.dbList()[0];
        }
        if (locationRow) {
          editWorkRequestStore.setValue('addressLine1', locationRow.addressLine1);
          editWorkRequestStore.setValue('city', locationRow.city);
          editWorkRequestStore.setValue('stateProvince', locationRow.stateProvince);
          editWorkRequestStore.setValue('storeNumber', locationRow.storeNumber);
          editWorkRequestStore.setValue('locationId', locationRow.locationId);
        }
        return locationRow;
      }}
    />
  );
}

function ChooseClient() {
  const clientLOVStore = useCOPClientsLOVStore();
  const session = useClientSessionSnapshot();
  const locationsLOVStore = useCOPLocationsLOVStore();
  const editWorkRequestStore = useAddCOPWorkRequestsStore();
  const workRequestRow = useCurrentRow(editWorkRequestStore);
  assertExists(workRequestRow, 'Work request row is required');
  const rowId = editWorkRequestStore.rowId(workRequestRow);

  useEffect(() => {
    if (!workRequestRow.clientId && session.settings.clientId) {
      editWorkRequestStore.setValue('clientId', session.settings.clientId);
    }
  }, [editWorkRequestStore, workRequestRow.clientId, session.settings.clientId]);

  if (!session.roles.includes('WORK_COORDINATOR')) {
    return null;
  }

  return (
    <AsyncComboboxInput
      label="Client"
      labelOnTop
      value={workRequestRow.clientId}
      getOptions={async (filter) => {
        await clientLOVStore.executeQuery({
          query: {
            filter: [
              {
                anyof: [
                  {
                    clientName: { like: filter, ignoreCase: true },
                  },
                ],
              },
            ],
          },
        });
        return clientLOVStore.dbList();
      }}
      getLabel={(option) => `${option.clientName} (${option.clientId})`}
      getValue={(option) => option.clientId}
      onSelect={(value, option) => {
        userSessionState.session.settings.clientId = value;
        locationsLOVStore.clear();
        editWorkRequestStore.updateRow(rowId, {
          clientId: value,
          clientName: option?.clientName,
          locationId: undefined,
          addressLine1: undefined,
          city: undefined,
          stateProvince: undefined,
          storeNumber: undefined,
          clientContactId: undefined,
          clientContactFirstName: undefined,
          clientContactLastName: undefined,
          clientContactEmail: undefined,
        });
      }}
      minSearchLength={1}
      getOptionForValue={async (clientId) => {
        if (workRequestRow.clientName && workRequestRow.clientId === clientId) {
          return {
            clientId,
            clientName: workRequestRow.clientName,
          } as Readonly<DBRow<COPClients>>;
        }
        const rows = clientLOVStore.dbList();
        let row = rows.find((r) => r.clientId === clientId);
        if (!row) {
          await clientLOVStore.executeQuery({
            query: {
              data: {
                clientId,
              },
            },
          });
          row = clientLOVStore.dbList()[0];
        }
        if (row) {
          editWorkRequestStore.setValue('clientId', row.clientId);
          editWorkRequestStore.setValue('clientName', row.clientName);
        }
        return row;
      }}
    />
  );
}

function ChooseClientContact() {
  const contactsLOVStore = useCOPContactsLOVStore();
  const editWorkRequestStore = useAddCOPWorkRequestsStore();
  const workRequestRow = useCurrentRow(editWorkRequestStore);
  assertExists(workRequestRow, 'Row is required');

  return (
    <AsyncComboboxInput
      label="Client Contact"
      labelOnTop
      value={workRequestRow?.clientContactId}
      getOptions={async (filter) => {
        await contactsLOVStore.executeQuery({
          query: {
            filter: [
              {
                anyof: [
                  {
                    firstName: { like: filter, ignoreCase: true },
                  },
                  {
                    lastName: { like: filter, ignoreCase: true },
                  },
                  {
                    email: { like: filter, ignoreCase: true },
                  },
                ],
              },
            ],
          },
        });
        return contactsLOVStore.dbList();
      }}
      getLabel={(option) => `${option.firstName} ${option.lastName} (${option.email})`}
      getValue={(option) => option.contactId}
      onSelect={(value, option) => {
        editWorkRequestStore.setValue('clientContactId', value);
        editWorkRequestStore.setValue('clientContactFirstName', option?.firstName);
        editWorkRequestStore.setValue('clientContactLastName', option?.lastName);
        editWorkRequestStore.setValue('clientContactEmail', option?.email);
      }}
      minSearchLength={1}
      getOptionForValue={async (contactId) => {
        if (workRequestRow?.clientContactEmail && workRequestRow?.clientContactId === contactId) {
          return {
            contactId: workRequestRow.clientContactId,
            firstName: workRequestRow.clientContactFirstName,
            lastName: workRequestRow.clientContactLastName,
            email: workRequestRow.clientContactEmail,
          } as Readonly<DBRow<COPContacts>>;
        }
        const rows = contactsLOVStore.dbList();
        let locationRow = rows.find((r) => r.contactId === contactId);
        if (!locationRow) {
          await contactsLOVStore.executeQuery({
            query: {
              data: {
                contactId,
              },
            },
          });
          locationRow = contactsLOVStore.dbList()[0];
        }
        if (locationRow) {
          editWorkRequestStore.setValue('clientContactFirstName', locationRow.firstName);
          editWorkRequestStore.setValue('clientContactLastName', locationRow.lastName);
          editWorkRequestStore.setValue('clientContactEmail', locationRow.email);
          editWorkRequestStore.setValue('clientContactId', locationRow.contactId);
        }
        return locationRow;
      }}
    />
  );
}
