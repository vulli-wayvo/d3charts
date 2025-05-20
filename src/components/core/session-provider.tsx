'use client';

import { updateProfile } from '@/app/(secure)/user/profile/actions';
import { deepUnwrap } from '@/lib/core/common/deepUtils';
import { areEqualShallow } from '@/lib/core/common/isEmpty';
import { GUEST_USER_SESSION, type UserSession } from '@/lib/core/common/types/UserSession';
import type { UserSettings } from '@/lib/core/common/types/UserSettings';
import { type ReactNode, useEffect, useState } from 'react';
import { proxy, type Snapshot, subscribe, useSnapshot } from 'valtio';
import { SessionContext } from './session-context';

type UserSessionState = {
  session: UserSession;
};

export const userSessionState = proxy<UserSessionState>({ session: GUEST_USER_SESSION });

export function useClientSessionSnapshot(): Snapshot<UserSession> {
  const { session } = useSnapshot<UserSessionState>(userSessionState);
  return session ?? GUEST_USER_SESSION;
}

export function SessionProvider({ children, session: initialSession }: { children: ReactNode; session: UserSession }) {
  const [session, setSession] = useState<UserSession>(initialSession);

  useEffect(() => {
    userSessionState.session = initialSession;
  }, [initialSession]);

  useEffect(() => {
    return subscribe(userSessionState, () => {
      if (userSessionState.session) {
        setSession(userSessionState.session);
      }
    });
  }, []);

  useEffect(() => {
    let previousSettings = deepUnwrap(userSessionState.session?.settings);
    return subscribe(userSessionState, () => {
      const newSettings = userSessionState.session?.settings;
      if (newSettings && !areEqualShallow(previousSettings, newSettings)) {
        for (const key in newSettings) {
          // @ts-expect-error - key is valid
          const value = newSettings[key];
          // @ts-expect-error - key is valid
          const oldValue = previousSettings?.[key];
          if (value !== oldValue) {
            updateProfile(key as keyof UserSettings, value);
          }
        }
        previousSettings = deepUnwrap(newSettings);
      }
    });
  }, []);

  return <SessionContext value={session}>{children}</SessionContext>;
}
