'use client';

import { useClientSession } from '@/components/core/session-context';
import { assertExists } from '@/components/core/utils/assert';
import type { COPClients } from '@/lib/common/ds/types/cop/COPClients';
import type { COPContacts } from '@/lib/common/ds/types/cop/COPContacts';
import type { COPLocations } from '@/lib/common/ds/types/cop/COPLocations';
import type { COPWorkRequests } from '@/lib/common/ds/types/cop/COPWorkRequests';
import type { COPWorkRequestShifts } from '@/lib/common/ds/types/cop/COPWorkRequestShifts';
import { useStore } from '@/lib/core/client/store';

export function useCOPWorkRequestsDashboardStore() {
  return useStore<COPWorkRequests>({
    datasourceId: 'COPWorkRequests',
    page: 'cop-work-requests-page',
    alias: 'cop-work-requests-dashboard',
    limit: 100,
    ignorePKDuplicate: true,
    onInitialized: async (store) => {
      return store.executeQuery({
        query: {
          aggregate: [
            {
              code: 'workRequestId',
              func: 'Count',
              intoCode: 'workRequestId',
            },
          ],
          groupBy: ['status'],
        },
      });
    },
  });
}

export function useCOPWorkRequestsRecentStore() {
  const session = useClientSession();
  const userId = session?.userId;
  assertExists(userId, 'User ID not found');
  return useStore<COPWorkRequests>({
    datasourceId: 'COPWorkRequests',
    page: 'cop-work-requests-page',
    alias: 'cop-work-requests-recent',
    limit: 5,
    ignorePKDuplicate: true,
    onInitialized: async (store) => {
      return store.executeQuery({
        query: {
          filter: [
            {
              lastUpdateDate: { after: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() },
            },
            {
              anyof: [
                {
                  lastUpdatedBy: { eq: userId },
                },
                {
                  createdBy: { eq: userId },
                },
              ],
            },
          ],
          sort: {
            lastUpdateDate: -1,
          },
        },
      });
    },
  });
}

export function useAddCOPWorkRequestsStore() {
  return useStore<COPWorkRequests>({
    datasourceId: 'COPWorkRequests',
    page: 'cop-work-requests-page',
    alias: 'cop-work-requests-add',
    limit: 1,
    onInitialized: async (store) => {
      store.setIsLoading(false);
    },
  });
}

export function useCOPClientsLOVStore() {
  return useStore<COPClients>({
    datasourceId: 'COPClients',
    page: 'cop-clients-page',
    alias: 'cop-clients-lov',
    limit: 20,
    select: ['clientId', 'clientName'],
  });
}

export function useAddCOPLocationsStore() {
  return useStore<COPLocations>({
    datasourceId: 'COPLocations',
    page: 'cop-locations-page',
    alias: 'cop-locations-add',
    limit: 1,
    onInitialized: async (store) => {
      store.setIsLoading(false);
    },
  });
}

export function useCOPLocationsLOVStore() {
  return useStore<COPLocations>({
    datasourceId: 'COPLocations',
    page: 'cop-locations-page',
    alias: 'cop-locations-lov',
    limit: 20,
    select: ['locationId', 'storeNumber', 'addressLine1', 'city', 'stateProvince'],
  });
}

export function useCOPContactsLOVStore() {
  return useStore<COPContacts>({
    datasourceId: 'COPContacts',
    page: 'cop-contacts-page',
    alias: 'cop-contacts-lov',
    limit: 20,
    select: ['contactId', 'firstName', 'lastName', 'email'],
  });
}

export function useCOPWorkRequestShiftsStore() {
  return useStore<COPWorkRequestShifts>({
    datasourceId: 'COPWorkRequestShifts',
    page: 'cop-work-request-shifts-page',
    alias: 'cop-work-request-shifts-all',
    limit: 2000,
    onInitialized: async (store) => {
      store.setIsLoading(false);
    },
  });
}
