import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import type { State } from './types';

const KEY = 'ztm-app-v1';

export function freshState(): State {
  return { v: 1, signedIn: false, email: '', name: '', brokerage: '', notif: true, orders: [], draft: null, sample: null, after: null };
}

let state: State = freshState();
let hydrated = false;
const listeners = new Set<() => void>();

export function getState() {
  return state;
}

/** Replace state immutably and persist. */
export function setState(fn: (s: State) => State) {
  state = fn(state);
  listeners.forEach((l) => l());
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => sel(state), () => sel(state));
}

export async function hydrate() {
  if (hydrated) return;
  try {
    const j = await AsyncStorage.getItem(KEY);
    const s = j ? (JSON.parse(j) as State) : null;
    if (s && s.v === 1 && Array.isArray(s.orders)) state = { ...freshState(), ...s, after: null };
  } catch {}
  hydrated = true;
  listeners.forEach((l) => l());
}

/** For tests: start from a clean slate or a saved snapshot. */
export function resetStore(s?: State) {
  state = s ?? freshState();
  hydrated = true;
  listeners.forEach((l) => l());
}

/** For tests: read the saved copy again, as on a cold start. */
export async function rehydrateForTest() {
  state = freshState();
  hydrated = false;
  await hydrate();
}
