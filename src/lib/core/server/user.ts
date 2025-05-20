import { hashPassword } from '@/auth';
import type { PoolClient } from 'pg';
import type { UserSettings } from '../common/types/UserSettings';

export interface User {
  id: string;
  userName: string; // varchar maps to string
  userId?: number; // integer, optional because it's not marked as NOT NULL
  email: string; // varchar maps to string
  displayName: string; // varchar maps to string
  locationName?: string; // varchar, optional because it can be NULL
  picture?: string; // text, optional because it can be NULL
  createdAt?: Date; // timestamptz maps to Date
  createdBy?: string; // varchar maps to string
  updatedAt?: Date; // timestamptz maps to Date
  updatedBy?: string; // varchar maps to string
  startDate?: Date; // timestamptz maps to Date
  endDate?: Date; // timestamptz, optional because it can be NULL
  passwordHash: string; // varchar maps to string
  apiKey?: string; // varchar, optional because it can be NULL
  apiSecret?: string; // varchar, optional because it can be NULL
  previousPasswordHashes: string[]; // jsonb maps to any, could be more specific with an interface if structure is known
  lastLogin?: Date; // timestamptz, optional because it can be NULL
  ipAddress?: string; // varchar, optional because it can be NULL
  locked?: boolean; // boolean maps directly
  failedLoginAttempts: number; // integer maps to number
  lastFailedLogin?: Date; // timestamptz, optional because it can be NULL
  lastFailedLoginIpAddress?: string; // varchar, optional because it can be NULL
  lastPasswordReset?: Date; // timestamptz, optional because it can be NULL
  lastPasswordResetIpAddress?: string; // varchar, optional because it can be NULL
  lastPasswordResetBy?: string; // varchar, optional because it can be NULL
  settings: UserSettings; // jsonb maps to any, could be more specific with an interface if structure is known
}

export async function createUser(client: PoolClient, user: User) {
  user.createdAt = new Date();
  user.createdBy = 'system';
  user.updatedAt = new Date();
  user.updatedBy = 'system';
  user.startDate = user.startDate ?? new Date();
  user.passwordHash = await hashPassword(user.passwordHash);

  await client.query(
    `INSERT INTO wv_users(
	user_name, user_id, email, display_name, location_name, picture, 
    created_at, created_by, updated_at, updated_by, start_date, end_date, 
    password_hash, api_key, api_secret, previous_password_hashes, last_login, 
    ip_address, locked, failed_login_attempts, last_failed_login, 
    last_failed_login_ip_address, last_password_reset, last_password_reset_ip_address, 
    last_password_reset_by, settings)
	VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, 
        $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26)`,
    [
      user.userName,
      user.userId,
      user.email,
      user.displayName,
      user.locationName,
      user.picture,
      user.createdAt,
      user.createdBy,
      user.updatedAt,
      user.updatedBy,
      user.startDate,
      user.endDate,
      user.passwordHash,
      user.apiKey,
      user.apiSecret,
      user.previousPasswordHashes ?? [],
      user.lastLogin,
      user.ipAddress,
      user.locked ?? false,
      user.failedLoginAttempts ?? 0,
      user.lastFailedLogin,
      user.lastFailedLoginIpAddress,
      user.lastPasswordReset,
      user.lastPasswordResetIpAddress,
      user.lastPasswordResetBy,
      user.settings ?? {},
    ],
  );
}
