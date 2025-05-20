import { useClientSession } from '@/components/core/session-context';

export function useHasRole(...role: string[]) {
  const { roles } = useClientSession();
  return roles.some((r) => role.includes(r));
}
