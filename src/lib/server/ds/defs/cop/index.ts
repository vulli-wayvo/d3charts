/* Copyright (c) 2024-present Wayvo Corp. */

import { COPMetroOneUserDetailsVDS } from './COPMetroOneUserDetailsVDS';
import { COPContactsDS } from './COPContactsDS';
import { COPGuardTypesDS } from './COPGuardTypesDS';
import { COPLocationsDS } from './COPLocationsDS';
import { COPWorkRequestLocationsDS } from './COPWorkRequestLocationsDS';
import { COPWorkRequestDocumentsDS } from './COPWorkRequestDocumentsDS';
import { COPWorkRequestShiftsDS } from './COPWorkRequestShiftsDS';
import { COPWorkRequestsDS } from './COPWorkRequestsDS';
import { COPAffiliateDetailsVDS } from './COPAffiliateDetailsVDS';
import { COPAffiliatesDS } from './COPAffiliatesDS';
import { COPClientsDS } from './COPClientsDS';
import { COPUsersDS } from './COPUsersDS';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const COPDataSources: any = {
  COPMetroOneUserDetailsV: COPMetroOneUserDetailsVDS,
  COPContacts: COPContactsDS,
  COPGuardTypes: COPGuardTypesDS,
  COPLocations: COPLocationsDS,
  COPWorkRequestLocations: COPWorkRequestLocationsDS,
  COPWorkRequestDocuments: COPWorkRequestDocumentsDS,
  COPWorkRequestShifts: COPWorkRequestShiftsDS,
  COPWorkRequests: COPWorkRequestsDS,
  COPAffiliateDetailsV: COPAffiliateDetailsVDS,
  COPAffiliates: COPAffiliatesDS,
  COPClients: COPClientsDS,
  COPUsers: COPUsersDS,
};
