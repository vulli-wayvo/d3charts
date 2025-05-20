'use server';

import type { UserSession } from '@/lib/core/common/types/UserSession';
import type { UserSettings } from '@/lib/core/common/types/UserSettings';
import { executeQuery } from './db';
import { auth } from '@/auth';

export async function getUserSession(): Promise<UserSession | null> {
  const session = await auth();
  const { id, userName } = session?.user ?? {};
  if (!userName || !id) {
    return null;
  }
  const result = await executeQuery<{
    email: string;
    display_name: string;
    picture: string;
    settings: UserSettings;
    user_id?: number;
  }>(
    `SELECT
      email,
      display_name,
      user_id,
      picture,
      settings
    FROM wv_users WHERE user_name = $1`,
    [userName],
  );
  const user = result.rows[0];

  if (!user) {
    throw new Error(`User not found: ${userName}`);
  }

  const rolesResult = await executeQuery<{
    role_code: string;
  }>(
    `SELECT
      role_code
    FROM wv_user_roles WHERE user_name = $1`,
    [userName],
  );

  const userSession: UserSession = {
    id,
    name: user.display_name,
    email: user.email,
    image: user.picture,
    userName,
    userId: user.user_id,
    roles: rolesResult.rows.map((row) => row.role_code),
    settings: user.settings,
  };

  return userSession;
}
