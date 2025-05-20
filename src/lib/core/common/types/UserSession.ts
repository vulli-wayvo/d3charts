import type { UserSettings } from './UserSettings';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  image?: string;
  userName: string;
  userId?: number;
  roles: string[];
  settings: UserSettings;
}

export const GUEST_USER_SESSION: Readonly<UserSession> = Object.freeze({
  id: '',
  name: 'Guest',
  email: 'guest@example.com',
  userName: 'guest',
  userId: 0,
  roles: ['guest'],
  settings: {
    theme: 'light' as const,
  },
});
