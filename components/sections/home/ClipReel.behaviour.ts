import { Behaviour } from "@/lib/behaviour";
import { prefersReducedMotion } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { observeInView } from "@/lib/in-view";
import { motionPaused } from "@/lib/motion";

/** All distances are in clips: 1 is the width of a clip and the gap next to it */
const DRIFT = 0.17;
/** Pixels before a press becomes a drag */
const DRAG_THRESHOLD = 6;
/** How quickly the row returns to its own speed after a throw */
const FRICTION = 2.6;
const MAX_SPEED = 9;

/** Moves the clips sideways without end. They can be dragged and thrown, and wait while the pointer or the keyboard is on one. */
export default class ClipReelBehaviour extends Behaviour {
  private items = this.$$("[data-reel-item]");
  private offset = 0;
  private speed = 0;
  private isHeld = false;
  private press: { id: number; x: number; offset: number; lastX: number; lastTime: number } | null = null;
  private isDragging = false;
  private abort = new AbortController();
  private stopWatching?: () => void;

  mount() {
    const { signal } = this.abort;
    this.el.addEventListener("pointerdown", this.onPointerDown, { signal });
    this.el.addEventListener("dragstart", (event) => event.preventDefault(), { signal });
    this.el.addEventListener("click", this.onClick, { signal, capture: true });
    this.el.addEventListener("focusin", this.onFocus, { signal });
    this.el.addEventListener("focusout", () => (this.isHeld = false), { signal });
    if (matchMedia("(hover: hover)").matches) {
      this.el.addEventListener("pointerenter", () => (this.isHeld = true), { signal });
      this.el.addEventListener("pointerleave", () => (this.isHeld = false), { signal });
    }
    this.stopWatching = observeInView(this.el, (isInView) => {
      gsap.ticker.remove(this.tick);
      if (isInView) gsap.ticker.add(this.tick);
    });
  }

  unmount() {
    this.abort.abort();
    this.stopWatching?.();
    gsap.ticker.remove(this.tick);
    gsap.killTweensOf(this);
  }

  /** The width of a clip and its gap, in pixels */
  private get step() {
    const [item] = this.items;
    return item.offsetWidth + parseFloat(getComputedStyle(item).getPropertyValue("--gap")) * (window.innerWidth / 100);
  }

  private tick = (_time: number, delta: number) => {
    if (this.isDragging) return;
    if (motionPaused.get() && !this.press) this.speed = 0;
    const seconds = Math.min(delta, 50) / 1000;
    const rest = this.isHeld || motionPaused.get() || prefersReducedMotion() ? 0 : DRIFT;
    this.speed += (rest - this.speed) * Math.min(1, seconds * FRICTION);
    if (Math.abs(this.speed) < 0.001) return;
    this.offset += this.speed * seconds;
    this.place();
  };

  private place() {
    const count = this.items.length;
    this.items.forEach((item, i) => {
      const from = i - (count - 1) / 2 - this.offset;
      const place = from - count * Math.round(from / count);
      item.style.setProperty("--place", place.toFixed(4));
      item.style.zIndex = String(count - Math.round(Math.abs(place)));
    });
  }

  private onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    this.press = { id: event.pointerId, x: event.clientX, offset: this.offset, lastX: event.clientX, lastTime: performance.now() };
    const { signal } = this.abort;
    window.addEventListener("pointermove", this.onPointerMove, { signal });
    window.addEventListener("pointerup", this.onPointerUp, { signal });
    window.addEventListener("pointercancel", this.onPointerUp, { signal });
  };

  private onPointerMove = (event: PointerEvent) => {
    const { press } = this;
    if (press?.id !== event.pointerId) return;
    if (!this.isDragging) {
      if (Math.abs(event.clientX - press.x) < DRAG_THRESHOLD) return;
      this.isDragging = true;
      this.el.classList.add("is-dragging");
    }
    const { step } = this;
    const now = performance.now();
    const elapsed = Math.max(1, now - press.lastTime) / 1000;
    this.speed = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, (press.lastX - event.clientX) / step / elapsed));
    press.lastX = event.clientX;
    press.lastTime = now;
    this.offset = press.offset + (press.x - event.clientX) / step;
    this.place();
  };

  private onPointerUp = (event: PointerEvent) => {
    if (this.press?.id !== event.pointerId) return;
    // A pointer that rested before it let go does not throw
    if (performance.now() - this.press.lastTime > 80) this.speed = 0;
    this.press = null;
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerup", this.onPointerUp);
    window.removeEventListener("pointercancel", this.onPointerUp);
    // The click that follows a drag has to be ignored first
    if (this.isDragging)
      window.setTimeout(() => {
        this.isDragging = false;
        this.el.classList.remove("is-dragging");
      });
  };

  private onClick = (event: MouseEvent) => {
    if (!this.isDragging) return;
    event.preventDefault();
    event.stopPropagation();
  };

  /** Brings the clip that is reached with the keyboard to the middle */
  private onFocus = (event: FocusEvent) => {
    const { target } = event;
    if (!(target instanceof HTMLElement) || !target.matches(":focus-visible")) return;
    const item = target.closest<HTMLElement>("[data-reel-item]");
    if (!item) return;
    this.isHeld = true;
    this.speed = 0;
    gsap.to(this, {
      offset: this.offset + parseFloat(item.style.getPropertyValue("--place")),
      duration: prefersReducedMotion() ? 0 : 0.5,
      ease: "power3.out",
      onUpdate: () => this.place(),
    });
  };
}
