type Callback = (isInView: boolean, entry: IntersectionObserverEntry) => void;
type Options = {
  /** Grows or shrinks the area that counts as "in view", like a CSS margin */
  rootMargin?: string;
  /** Class to add while the element is in view */
  className?: string;
};

// One observer per margin, shared by every element that uses it
const observers = new Map<string, { observer: IntersectionObserver; callbacks: Map<Element, Set<Callback>> }>();

/** Calls back each time an element enters or leaves the screen. Returns a function that stops watching. */
export function observeInView(element: Element, callback: Callback, { rootMargin = "0px", className = "is-inview" }: Options = {}) {
  let group = observers.get(rootMargin);
  if (!group) {
    const callbacks = new Map<Element, Set<Callback>>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) for (const cb of [...(callbacks.get(entry.target) ?? [])]) cb(entry.isIntersecting, entry);
      },
      { rootMargin, threshold: 0 },
    );
    group = { observer, callbacks };
    observers.set(rootMargin, group);
  }
  const { observer, callbacks } = group;

  const notify: Callback = (isInView, entry) => {
    if (className) element.classList.toggle(className, isInView);
    callback(isInView, entry);
  };
  const existing = callbacks.get(element);
  if (existing) existing.add(notify);
  else callbacks.set(element, new Set([notify]));
  // Observing again makes the browser report the current state to the new callback
  observer.unobserve(element);
  observer.observe(element);

  return () => {
    const set = callbacks.get(element);
    set?.delete(notify);
    if (set && set.size === 0) {
      callbacks.delete(element);
      observer.unobserve(element);
    }
  };
}

/** Calls back once, the first time an element comes into view */
export function onceInView(element: Element, callback: () => void, { rootMargin = "200px" }: { rootMargin?: string } = {}) {
  let done = false;
  const stop = observeInView(
    element,
    (isInView) => {
      if (!isInView || done) return;
      done = true;
      queueMicrotask(() => stop());
      callback();
    },
    { rootMargin, className: "" },
  );
  return stop;
}
