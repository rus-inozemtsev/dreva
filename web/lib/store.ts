/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { useSyncExternalStore } from "react";

/** Value that several components of the page share. */
export interface Store<T> {
  get: () => T;
  set: (value: T) => void;
  /** Returns the value before the first change. */
  getInitial: () => T;
  /** Calls the listener after every change and returns a function that stops it. */
  subscribe: (listener: () => void) => () => void;
}

/** Creates a shared value. */
export function createStore<T>(initial: T): Store<T> {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set: (next) => {
      value = next;
      for (const listener of listeners) {
        listener();
      }
    },
    getInitial: () => initial,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Reads a shared value and renders the component again when it changes. */
export function useStore<T>({ subscribe, get, getInitial }: Store<T>): T {
  return useSyncExternalStore(subscribe, get, getInitial);
}
