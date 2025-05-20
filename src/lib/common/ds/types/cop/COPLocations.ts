/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';

export const Regions = ['West', 'Northeast', 'Central South', 'All Regions'] as const;

export type Region = (typeof Regions)[number];

export const RegionOptions = Regions.map((region) => ({
  label: region,
  value: region,
}));

export const LocationStatuses = ['Draft', 'Active', 'Inactive'] as const;

export type LocationStatus = (typeof LocationStatuses)[number];

export const LocationStatusOptions = LocationStatuses.map((status) => ({
  label: status,
  value: status,
}));

export interface COPLocations {
  addressLine1: string;
  addressLine2?: string | null;
  alternateStateCode?: string | null;
  city: string;
  clientId: string;
  createdBy?: number | null;
  creationDate?: ISODateString | null;
  isGeofenced: boolean;
  lastUpdateDate?: ISODateString | null;
  lastUpdatedBy?: number | null;
  locationId: string;
  region: Region;
  stateProvince: string;
  storeNumber: string;
  tracktikSiteId?: string | null;
  ukgSiteId?: string | null;
  zipPostalCode: string;
  locationStatus: LocationStatus;
}
