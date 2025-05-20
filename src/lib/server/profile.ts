import type { Session } from 'next-auth';

export function checkAndGetCustomerName(session: Session): string {
  if (!session.user.customerName) {
    throw new Error('Customer access denied!');
  }
  return session.user.customerName;
}
