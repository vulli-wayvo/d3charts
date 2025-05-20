'use server';
import { update } from '@/auth';
import type { UserSettings } from '@/lib/core/common/types/UserSettings';
import { executeQuery } from '@/lib/core/server/db';
import { withSessionAction } from '@/lib/core/server/withDB';

export const updateProfile = withSessionAction(async (session, args) => {
  const [key, value] = args;
  const { user } = session;
  const { userName } = user;

  if (key === 'clientId') {
    if (!user.roles.includes('WORK_COORDINATOR') && !user.roles.includes('user_admin')) {
      throw new Error('User is not authorized to update client information');
    }
  }

  if (key === 'affiliateId') {
    if (!user.roles.includes('AFFILIATE_COORDINATOR') && !user.roles.includes('user_admin')) {
      throw new Error('User is not authorized to update affiliate information');
    }
  }

  const result = await executeQuery(`UPDATE wv_users SET settings[$1] = $2 WHERE user_name = $3`, [
    key,
    JSON.stringify(value),
    userName,
  ]);
  if (result.rowCount === 0) {
    throw new Error('User not found');
  }

  if (['clientId', 'affiliateId', 'customerName'].includes(key) && typeof value === 'string') {
    await update({ user: { ...session.user, [key]: value } });
  }

  return { status: 'OK' };
}) as <K extends keyof UserSettings>(
  key: K,
  value: UserSettings[K],
) => Promise<{ status: 'OK' | 'ERROR'; message?: string }>;
