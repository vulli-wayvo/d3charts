'use client';

import type { COPWorkRequestDocuments } from '@/lib/common/ds/types/cop/COPWorkRequestDocuments';
import { useStore } from '@/lib/core/client/store';

export function useCOPWorkRequestDocumentsStore() {
  return useStore<COPWorkRequestDocuments>({
    datasourceId: 'COPWorkRequestDocuments',
    page: 'cop-work-request-documents-page',
    alias: 'cop-work-request-documents-all',
    limit: 20,
    includeCount: true,
    autoQuery: true,
  });
}
