/* Copyright (c) 2024-present Wayvo Corp. */

import { UserAvatarDS } from './UserAvatarDS';
import { AuditDataSource } from './AuditDataSource';
import { RolesDataSource } from './RolesDataSource';
import { SavedSearchDataSource } from './SavedSearchDataSource';
import { UsersDataSource } from './UsersDataSource';
import { UserSessionsDataSource } from './UserSessionsDataSource';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const COREDataSources: any = {
  UserAvatar: UserAvatarDS,
  Audit: AuditDataSource,
  Roles: RolesDataSource,
  SavedSearch: SavedSearchDataSource,
  UserSessions: UserSessionsDataSource,
  Users: UsersDataSource,
};
