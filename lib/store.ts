export type Store<T> = {
  get: () => T;
  set: (value: T) => void;
  /** Calls back on every change. Returns a function that stops listening. */
  listen: (listener: (value: T) => void) => () => void;
};

/** A tiny observable value, for state that lives outside React (scroll position, window size…) */
export function createStore<T>(initial: T): Store<T> {
  let value = initial;
  const listeners = new Set<(value: T) => void>();
  return {
    get: () => value,
    set(next) {
      if (Object.is(next, value)) return;
      value = next;
      for (const listener of [...listeners]) listener(value);
    },
    listen(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
