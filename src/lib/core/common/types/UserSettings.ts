export type Position = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center';

export type UserSettings = {
  theme: 'light' | 'dark' | 'system';
  notificationLocation?: Position;
  timezone?: string;
  dateFormat?: string;
  timeFormat?: string;
  sidebarOpen?: boolean;
  clientId?: string;
  affiliateId?: string;
};
