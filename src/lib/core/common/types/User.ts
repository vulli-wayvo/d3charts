import type { UserSettings } from './UserSettings';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  image: string;
  userName: string;
  roles: string[];
  settings: UserSettings;
}
