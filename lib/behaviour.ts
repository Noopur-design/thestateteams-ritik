/**
 * Base class for animations that change the page directly (GSAP timelines, drag and drop …).
 * React renders the markup, then the `useBehaviour` hook starts the matching behaviour on it and stops it on unmount.
 */
export abstract class Behaviour<T extends HTMLElement = HTMLElement> {
  constructor(readonly el: T) {}

  abstract mount(): void;
  abstract unmount(): void;

  get isConnected() {
    return this.el.isConnected;
  }

  protected $<E extends Element = HTMLElement>(selector: string) {
    return this.el.querySelector<E>(selector);
  }

  protected $$<E extends Element = HTMLElement>(selector: string) {
    return [...this.el.querySelectorAll<E>(selector)];
  }
}

export type BehaviourClass<T extends HTMLElement = HTMLElement> = new (el: T) => Pick<Behaviour, "mount" | "unmount">;
