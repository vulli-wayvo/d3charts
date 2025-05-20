/* Copyright (c) 2024-present Wayvo Corp. */

import { proxy, useSnapshot } from 'valtio';
import type { Store, StoreState, TreeStoreState } from '../common/types/Store';
import type { Attribute } from '../common/ds/types/Attribute';
import type { UserAvatar } from '@/lib/common/ds/types/core/UserAvatar';

type GlobalState = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  global: Record<string, any>;
  userAvatars: Record<string | number, UserAvatar | { isLoading: boolean }>;
};

const GUEST_USER_AVATAR: UserAvatar = {
  displayName: 'Guest',
  email: 'guest',
  startDate: new Date().toISOString(),
  userId: -1,
  userName: 'GUEST',
};

export const globalState = proxy<GlobalState>({
  global: {},
  userAvatars: { $x$: GUEST_USER_AVATAR },
});

export function useUserAvatar(userId: string | number = '$x$'): UserAvatar | { isLoading: boolean } {
  if (!globalState.userAvatars[userId]) {
    globalState.userAvatars[userId] = { isLoading: true };
  }
  return useSnapshot(globalState.userAvatars)[userId];
}

export function putUserAvatar(userId: string | number, userAvatar: UserAvatar) {
  globalState.userAvatars[userId] = userAvatar;
}

export function useGlobalSnapshot<T>(key: string, initializeStateCallback: () => T) {
  if (!globalState.global[key]) {
    globalState.global[key] = initializeStateCallback();
  }
  return useSnapshot(globalState.global[key]) as T;
}

export function getOrCreateGlobalState<T>(key: string, initializeStateCallback: () => T) {
  if (!globalState.global[key]) {
    globalState.global[key] = initializeStateCallback();
  }
  return globalState.global[key] as T;
}

export function getGlobalState<T>(key: string) {
  return globalState.global[key] as T;
}

type State = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: Record<string, StoreState<any>>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  attributes: Record<string, Attribute<any>[]>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pkAttributes: Record<string, Attribute<any>[]>;
  treeState: Record<string, TreeStoreState>;
};

export const storeState = proxy<State>({
  data: {},
  attributes: {},
  pkAttributes: {},
  treeState: {},
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const STORE_CACHE = new Map<string, Store<any>>();
