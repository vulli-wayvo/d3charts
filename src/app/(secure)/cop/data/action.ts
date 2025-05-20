'use server';

import type { COPClients } from '@/lib/common/ds/types/cop/COPClients';
import { LocationStatuses, Regions, type COPLocations } from '@/lib/common/ds/types/cop/COPLocations';
import type { COPAffiliates } from '@/lib/common/ds/types/cop/COPAffiliates';
import type { COPContacts } from '@/lib/common/ds/types/cop/COPContacts';
import {
  GuardTypeOptions,
  WorkDurationOptions,
  WORK_REQUEST_STATUS_OPTIONS,
  type COPWorkRequests,
  type WorkDuration,
  type WorkRequestStatus,
} from '@/lib/common/ds/types/cop/COPWorkRequests';
import type { Row } from '@/lib/core/common/ds/types/filter';
import { getErrorMessage } from '@/lib/core/common/error';
import { newClient } from '@/lib/core/server/db';
import { postDataSource } from '@/lib/core/server/ds';
import { COPClientsDS } from '@/lib/server/ds/defs/cop/COPClientsDS';
import { COPLocationsDS } from '@/lib/server/ds/defs/cop/COPLocationsDS';
import { COPWorkRequestsDS } from '@/lib/server/ds/defs/cop/COPWorkRequestsDS';
import { COPAffiliatesDS } from '@/lib/server/ds/defs/cop/COPAffiliatesDS';
import { faker } from '@faker-js/faker';
import { add, format } from 'date-fns';
import { customAlphabet } from 'nanoid';
import { COPContactsDS } from '@/lib/server/ds/defs/cop/COPContactsDS';
import { auth } from '@/auth';

const nanoid = customAlphabet('23456789ABCDEFGHKMNPQRSTUVWXYZ', 5);

function maybeNull<T>(fn: () => T): T | undefined {
  return faker.datatype.boolean() ? fn() : undefined;
}

function generateCOPClients(count = 10): Row<COPClients>[] {
  const statuses = ['Active', 'Inactive'];
  const now = new Date().toISOString();
  let ukgCustomerNumber = 10000;
  const clientIds = new Set<string>();
  return Array.from({ length: count }, (): Row<COPClients> => {
    let clientId = `C${format(new Date(), 'yyMM')}-${nanoid()}`;
    while (clientIds.has(clientId)) {
      clientId = `C${format(new Date(), 'yyMM')}-${nanoid()}`;
    }
    if (ukgCustomerNumber === 10000) {
      clientId = 'C2504-WAYVO';
    }
    clientIds.add(clientId);
    return {
      accountStatus: faker.helpers.arrayElement(statuses),
      clientId,
      clientName: ukgCustomerNumber === 10000 ? 'Wayvo Corp' : faker.company.name(),
      createdBy: 1000,
      creationDate: now,
      deactivationDate: maybeNull(() => faker.date.past().toISOString()),
      docusignId: faker.string.uuid(),
      lastUpdateDate: now,
      lastUpdatedBy: 1000,
      netsuiteId: faker.string.uuid(),
      netsuiteProjectId: faker.string.uuid(),
      reactivationDate: maybeNull(() => faker.date.future().toISOString()),
      tracktikClientId: faker.string.uuid(),
      ukgClientId: faker.string.uuid(),
      ukgCustomerNumber: `${++ukgCustomerNumber}`,
      ukgName: faker.company.name(),
      _status: 'I',
    };
  });
}

const workRequestIds = new Set<string>();
function generateCOPWorkRequests(clientId: string, locationId: string, count = 10): Row<COPWorkRequests>[] {
  const statuses = Object.keys(WORK_REQUEST_STATUS_OPTIONS);
  const guardTypes = GuardTypeOptions.map((option) => option.value);
  const workDurations = WorkDurationOptions.map((option) => option.value);
  const now = new Date().toISOString();
  return Array.from({ length: count }, (): Row<COPWorkRequests> => {
    let workRequestId = `W${format(new Date(), 'yyMM')}-${nanoid()}`;
    while (workRequestIds.has(workRequestId)) {
      workRequestId = `W${format(new Date(), 'yyMM')}-${nanoid()}`;
    }
    workRequestIds.add(workRequestId);
    const startDate = faker.date.soon({ days: 90 }).toISOString();
    let endDate: string | undefined; // = faker.date.soon({ refDate: startDate, days: 180 }).toISOString();
    const workDuration = faker.helpers.arrayElement(workDurations) as WorkDuration;
    if (workDuration === 'Permanent' || workDuration === 'Long-term') {
      endDate = undefined;
    } else if (workDuration === 'Temporary' || workDuration === 'Emergency') {
      endDate = add(startDate, { days: faker.number.int({ min: 1, max: 7 }) }).toISOString();
    } else {
      endDate = add(startDate, { days: faker.number.int({ min: 8, max: 14 }) }).toISOString();
    }
    return {
      affiliateBillRate: maybeNull(() => faker.number.float({ min: 50, max: 200, fractionDigits: 0 })),
      affiliateId: maybeNull(() => `A${nanoid()}`),
      clientBillRate: maybeNull(() => faker.number.float({ min: 50, max: 200, fractionDigits: 0 })),
      clientId,
      createdBy: 1000,
      creationDate: now,
      startDate,
      endDate,
      guardTypeId: faker.helpers.arrayElement(guardTypes),
      includesHoliday: faker.datatype.boolean(),
      lastUpdateDate: now,
      lastUpdatedBy: 1000,
      locationId,
      status: faker.helpers.arrayElement(statuses) as WorkRequestStatus,
      totalGuardsRequired: maybeNull(() => faker.number.int({ min: 1, max: 20 })),
      workDuration,
      workRequestId,
      _status: 'I',
    };
  });
}

const locationIds = new Set<string>();
function generateCOPLocations(clientId: string, count = 10): Row<COPLocations>[] {
  const now = new Date().toISOString();

  return Array.from({ length: count }, (): Row<COPLocations> => {
    let locationId = `L${format(new Date(), 'yyMM')}-${nanoid()}`;
    while (locationIds.has(locationId)) {
      locationId = `L${format(new Date(), 'yyMM')}-${nanoid()}`;
    }
    locationIds.add(locationId);

    return {
      addressLine1: faker.location.streetAddress(),
      addressLine2: maybeNull(() => faker.location.secondaryAddress()),
      // alternateStateCode: maybeNull(() => faker.location.state()),
      city: faker.location.city(),
      clientId,
      createdBy: 1000,
      creationDate: now,
      isGeofenced: faker.datatype.boolean(),
      lastUpdateDate: now,
      lastUpdatedBy: 1000,
      locationId,
      region: faker.helpers.arrayElement(Regions),
      stateProvince: faker.location.state({ abbreviated: true }),
      storeNumber: faker.number.int({ min: 1, max: 9999 }).toString(),
      tracktikSiteId: maybeNull(() => nanoid()),
      ukgSiteId: maybeNull(() => nanoid()),
      zipPostalCode: faker.location.zipCode(),
      locationStatus: faker.helpers.arrayElement(LocationStatuses),
      _status: 'I',
    };
  });
}

const affiliateIds = new Set<string>();
function generateCOPAffiliates(count = 10): Row<COPAffiliates>[] {
  const statuses = ['Active', 'Inactive'];
  const now = new Date().toISOString();

  return Array.from({ length: count }, (): Row<COPAffiliates> => {
    let affiliateId = `A${format(new Date(), 'yyMM')}-${nanoid()}`;
    while (affiliateIds.has(affiliateId)) {
      affiliateId = `A${format(new Date(), 'yyMM')}-${nanoid()}`;
    }
    affiliateIds.add(affiliateId);

    const totalBids = faker.number.int({ min: 0, max: 100 });
    const successfulBids = faker.number.int({ min: 0, max: totalBids });
    const acceptanceRate = totalBids > 0 ? (successfulBids / totalBids) * 100 : 0;
    const netTerms = [15, 30, 45, 60, 75, 90];
    const randomIndex = Math.floor(Math.random() * netTerms.length);
    const netTerm = netTerms[randomIndex];

    return {
      accountStatus: faker.helpers.arrayElement(statuses),
      affiliateId,
      affiliateName: faker.company.name(),
      bidAcceptanceRate: maybeNull(() => acceptanceRate),
      createdBy: 1000,
      creationDate: now,
      docusignId: maybeNull(() => faker.string.uuid()),
      lastUpdateDate: now,
      lastUpdatedBy: 1000,
      netTerms: netTerm,
      successfulWorkRequestsBid: maybeNull(() => successfulBids),
      totalWorkRequestsBid: maybeNull(() => totalBids),
      _status: 'I',
    };
  });
}

const contactIds = new Set<string>();
function generateCOPContacts(referenceId: string, referenceType: string, count = 2): Row<COPContacts>[] {
  const now = new Date().toISOString();
  const contactTypes = ['Primary', 'Secondary'];
  const statuses = ['Active', 'Inactive'];

  return Array.from({ length: count }, (_, index): Row<COPContacts> => {
    let contactId = `${referenceType.charAt(0)}C${format(new Date(), 'yyMM')}-${nanoid()}`;
    while (contactIds.has(contactId)) {
      contactId = `${referenceType.charAt(0)}C${format(new Date(), 'yyMM')}-${nanoid()}`;
    }
    contactIds.add(contactId);

    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const email = faker.internet.email({ firstName, lastName });

    return {
      accountStatus: faker.helpers.arrayElement(statuses),
      contactId,
      contactType: faker.helpers.arrayElement(contactTypes),
      createdBy: 1000,
      creationDate: now,
      email,
      firstName,
      isPrimaryContact: index === 0, // First contact is primary
      lastName,
      lastUpdateDate: now,
      lastUpdatedBy: 1000,
      phoneNumber: maybeNull(() => faker.phone.number()),
      referenceId,
      referenceType,
      _status: 'I',
    };
  });
}

export async function generateTestData(): Promise<{ status: 'OK' | 'ERROR'; message: string }> {
  const session = await auth();
  if (!session) {
    return { status: 'ERROR', message: 'User session not found' };
  }
  const client = await newClient();
  await client.query('BEGIN');
  let count = 0;
  try {
    await client.query('DELETE FROM cop_clients');
    await client.query('DELETE FROM cop_locations');
    await client.query('DELETE FROM cop_work_requests');
    await client.query('DELETE FROM cop_affiliates');
    await client.query('DELETE FROM cop_contacts');
    const copClients = generateCOPClients(20);
    const copAffiliates = generateCOPAffiliates(10);
    await postDataSource(client, session, COPClientsDS, copClients);
    await postDataSource(client, session, COPAffiliatesDS, copAffiliates);

    // Generate contacts for affiliates
    for (const affiliate of copAffiliates) {
      if (affiliate.affiliateId) {
        const contacts = generateCOPContacts(affiliate.affiliateId, 'Affiliate', faker.number.int({ min: 1, max: 3 }));
        try {
          await postDataSource(client, session, COPContactsDS, contacts);
        } catch (e) {
          console.log(JSON.stringify(contacts));
          throw e;
        }
      }
    }

    for (const copClient of copClients) {
      // TODO: fix this
      session.user.clientId = copClient.clientId;
      const copLocations = generateCOPLocations(
        copClient.clientId ?? '',
        copClient.clientId === 'C2504-WAYVO' ? 200 : faker.number.int({ min: 2, max: 20 }),
      );
      const contacts = generateCOPContacts(copClient.clientId ?? '', 'Client', faker.number.int({ min: 1, max: 3 }));
      await postDataSource(client, session, COPLocationsDS, copLocations);
      await postDataSource(client, session, COPContactsDS, contacts);
      const requests = [];
      for (const copLocation of copLocations) {
        const rows = generateCOPWorkRequests(
          copClient.clientId ?? '',
          copLocation.locationId ?? '',
          faker.number.int({ min: 2, max: 5 }),
        );
        requests.push(...rows);
      }
      requests.forEach((request) => {
        request.clientContactId = contacts[0].contactId;
      });
      await postDataSource(client, session, COPWorkRequestsDS, requests);
      count += copLocations.length;
    }
    await client.query('COMMIT');
    return { status: 'OK', message: `Generated ${count} work requests` };
  } catch (error) {
    await client.query('ROLLBACK');
    return { status: 'ERROR', message: getErrorMessage(error) };
  } finally {
    client.release();
  }
}
