import { Behaviour } from "@/lib/behaviour";
import { device } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { observeInView } from "@/lib/in-view";
import { scrollState } from "@/lib/smooth-scroll";

/** Degrees between two pictures on the wheel */
const ANGLE = 44;
/** Size of the wheel, compared to the width of the element */
const RADIUS = 0.74;
/** Pictures further away than this from the front one are hidden */
const VISIBLE_DISTANCE = 1.55;
const DRAG_THRESHOLD = 8;
const RADIANS = Math.PI / 180;

// Speeds are in pictures per frame
const IDLE_SPEED = 0.002;
const IDLE_SPEED_TOUCH = 0.0034;
const SCROLL_BOOST = 0.0006325;
const NUDGE_SPEED = 0.12;
const MAX_FLING = 0.35;
const STANDSTILL = 0.0005;
/** How quickly the speed returns to normal */
const SMOOTHING = 0.05;

type Drag = { pointerId: number; startX: number; startY: number; lastX: number; delta: number; total: number; fling: number; isActive: boolean };

export default class CoverflowBehaviour extends Behaviour {
  private items = this.$$("[data-item]");
  private abort = new AbortController();
  private cleanups: (() => void)[] = [];
  /** Which picture is in front. 1.5 is halfway between the second and the third. */
  private rotation = 0;
  private velocity = 0;
  private direction = this.el.dataset.direction === "-1" ? -1 : 1;
  private radius = 0;
  private drag: Drag | null = null;
  private hasDragged = false;
  private isInView = false;

  mount() {
    const { signal } = this.abort;
    this.el.addEventListener("pointerdown", this.onPointerDown, { signal });
    this.el.addEventListener("pointermove", this.onPointerMove, { signal });
    window.addEventListener("pointerup", this.onPointerUp, { signal });
    window.addEventListener("pointercancel", this.onPointerUp, { signal });
    this.el.addEventListener("click", this.onClick, { signal });
    this.el.addEventListener("keydown", this.onKeyDown, { signal });

    gsap.set(this.items, { xPercent: -50, yPercent: -50, force3D: true });
    this.velocity = this.isReduced ? 0 : this.idleVelocity;
    this.layout();
    this.el.classList.add("is-ready");

    const resizeObserver = new ResizeObserver(() => this.layout());
    resizeObserver.observe(this.el);
    this.cleanups = [
      () => resizeObserver.disconnect(),
      device.listen(() => this.syncPlayback()),
      observeInView(
        this.el,
        (isInView) => {
          this.isInView = isInView;
          this.syncPlayback();
        },
        { className: "" },
      ),
    ];
  }

  unmount() {
    this.abort.abort();
    for (const cleanup of this.cleanups) cleanup();
    gsap.ticker.remove(this.update);
    this.el.classList.remove("is-ready", "is-dragging");
    gsap.set(this.items, { clearProps: "all" });
  }

  private get isReduced() {
    return device.get().isReducedMotion;
  }

  private get idleVelocity() {
    return (device.get().isTouchOrSmall ? IDLE_SPEED_TOUCH : IDLE_SPEED) * this.direction;
  }

  private syncPlayback() {
    gsap.ticker.remove(this.update);
    if (this.isInView && !this.isStandingStill) gsap.ticker.add(this.update);
  }

  private get isStandingStill() {
    return this.isReduced && !this.drag?.isActive && Math.abs(this.velocity) < STANDSTILL;
  }

  private update = () => {
    if (this.drag?.isActive) {
      this.velocity = this.drag.delta;
      this.drag.fling += (this.drag.delta - this.drag.fling) * 0.3;
      this.drag.delta = 0;
    } else {
      this.velocity += (this.getTargetVelocity() - this.velocity) * SMOOTHING;
      if (this.isStandingStill) {
        this.velocity = 0;
        gsap.ticker.remove(this.update);
      }
    }
    this.rotation = gsap.utils.wrap(0, this.items.length, this.rotation + this.velocity);
    this.layout();
  };

  /** Turns by itself, faster while the page scrolls */
  private getTargetVelocity() {
    if (this.isReduced) return 0;
    const boost = device.get().isTouchOrSmall ? 0 : Math.abs(scrollState.get().velocity) * SCROLL_BOOST * this.direction;
    return this.idleVelocity + boost;
  }

  /** How many places a picture is from the front, going the shortest way round */
  private distanceTo(index: number) {
    const half = this.items.length / 2;
    return gsap.utils.wrap(-half, half, index - this.rotation);
  }

  private layout() {
    this.radius = this.el.clientWidth * RADIUS;
    this.items.forEach((item, i) => {
      const distance = this.distanceTo(i);
      const angle = distance * ANGLE;
      const radians = angle * RADIANS;
      const isVisible = Math.abs(distance) <= VISIBLE_DISTANCE;
      gsap.set(item, {
        x: Math.sin(radians) * this.radius,
        z: (Math.cos(radians) - 1) * this.radius,
        rotateY: angle,
        opacity: isVisible ? 1 : 0,
        zIndex: Math.round(100 - Math.abs(distance) * 10),
        pointerEvents: isVisible ? "auto" : "none",
      });
    });
  }

  private nudge(direction: number) {
    this.direction = direction < 0 ? -1 : 1;
    this.velocity = NUDGE_SPEED * this.direction;
    this.syncPlayback();
  }

  private onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0 || this.drag) return;
    const { pointerId, clientX: x, clientY: y } = event;
    this.drag = { pointerId, startX: x, startY: y, lastX: x, delta: 0, total: 0, fling: 0, isActive: false };
    this.hasDragged = false;
    this.el.classList.add("is-dragging");
  };

  private onPointerMove = (event: PointerEvent) => {
    const { drag } = this;
    if (event.pointerId !== drag?.pointerId) return;
    if (!drag.isActive) {
      const [x, y] = [Math.abs(event.clientX - drag.startX), Math.abs(event.clientY - drag.startY)];
      if (x < DRAG_THRESHOLD && y < DRAG_THRESHOLD) return;
      if (y > x) return this.endDrag(); // the visitor is scrolling the page
      drag.isActive = true;
      this.hasDragged = true;
      this.el.setPointerCapture(event.pointerId);
      this.syncPlayback();
    }
    const moved = (drag.lastX - event.clientX) / (this.radius * ANGLE * RADIANS);
    drag.lastX = event.clientX;
    drag.delta += moved;
    drag.total += moved;
  };

  private onPointerUp = (event: PointerEvent) => {
    const { drag } = this;
    if (event.pointerId !== drag?.pointerId) return;
    if (drag.isActive) {
      if (Math.abs(drag.total) > 0.01) this.direction = Math.sign(drag.total); // keeps going the way it was dragged
      this.velocity = gsap.utils.clamp(-MAX_FLING, MAX_FLING, drag.fling);
    }
    this.endDrag();
  };

  private endDrag() {
    if (this.drag && this.el.hasPointerCapture(this.drag.pointerId)) this.el.releasePointerCapture(this.drag.pointerId);
    this.drag = null;
    this.el.classList.remove("is-dragging");
  }

  /** A click on a picture at the side turns the wheel that way */
  private onClick = (event: MouseEvent) => {
    if (this.hasDragged) return void (this.hasDragged = false);
    const item = (event.target as Element).closest<HTMLElement>("[data-item]");
    if (!item) return;
    const distance = this.distanceTo(this.items.indexOf(item));
    if (Math.abs(distance) >= 0.5) this.nudge(distance);
  };

  private onKeyDown = (event: KeyboardEvent) => {
    const direction = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    this.nudge(direction);
  };
}
