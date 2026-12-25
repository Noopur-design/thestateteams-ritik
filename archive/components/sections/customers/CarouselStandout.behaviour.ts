import { Flip } from "gsap/Flip";
import { Behaviour } from "@/lib/behaviour";
import { device, screenSize } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { observeInView } from "@/lib/in-view";

gsap.registerPlugin(Flip);

type Player = HTMLElement & Pick<HTMLVideoElement, "play" | "pause" | "muted" | "currentTime">;
type Direction = 1 | -1;
/** The movement from one slide to the one beside it */
type Step = { from: number; direction: Direction; timeline: gsap.core.Timeline };
type Drag = { pointerId: number; startX: number; startY: number; isActive: boolean; trail: { x: number; time: number }[] };

const STORY_TIME = 10;
const DRAG_THRESHOLD = 10;

/** One swipe goes at most this many slides further */
const MAX_SLIDES = 2;
// It moves on when dragged this part of a slide, or let go faster than this (in pixels per second)
const SWIPE_DISTANCE = 0.28;
const SWIPE_SPEED = 280;
/** Goes two slides further from here, the throw included */
const LONG_SWIPE_DISTANCE = 1.7;
/** Pixels per second that count as one extra slide */
const THROW_SPEED = 1100;
/** Speed is measured over the last moments of the drag, in milliseconds */
const TRAIL_TIME = 120;

export default class CarouselStandoutBehaviour extends Behaviour {
  private track = this.$("[data-track]")!;
  private caption = this.$("[data-caption]")!;
  private slides = this.$$("[data-slide]");
  private abort = new AbortController();
  private cleanups: (() => void)[] = [];
  private isInView = false;

  /** The slide in the middle, or where the movement started */
  private active = 0;
  /** How many slides it has moved from there, from -2 to 2. 0.5 is halfway to the next slide. */
  private offset = 0;
  private step: Step | null = null;
  private motion: gsap.core.Tween | null = null;
  private slideWidth = 1;

  private drag: Drag | null = null;
  private hasDragged = false;

  /** Fills the bar of the current slide, then shows the next slide */
  private story: gsap.core.Tween | null = null;

  mount() {
    const { signal } = this.abort;
    this.el.addEventListener("click", this.onClick, { signal });
    this.el.addEventListener("keydown", this.onKeyDown, { signal });
    this.el.addEventListener("pointerdown", this.onPointerDown, { signal });
    this.track.addEventListener("dragstart", (event) => event.preventDefault(), { signal });
    window.addEventListener("pointermove", this.onPointerMove, { signal });
    window.addEventListener("pointerup", this.onPointerUp, { signal });
    window.addEventListener("pointercancel", this.onPointerUp, { signal });
    document.addEventListener("visibilitychange", () => this.syncStory(), { signal });
    void import("@mux/mux-player").then(() => !signal.aborted && this.syncPlayers());

    this.cleanups = [
      observeInView(
        this.el,
        (isInView) => {
          this.isInView = isInView;
          this.syncPlayers();
          this.syncStory();
        },
        { className: "" },
      ),
      screenSize.listen(() => !this.isMoving && this.layout()),
    ];
    this.layout();
    this.restartStory();
    this.caption.textContent = this.slides[0].dataset.slide!;
  }

  unmount() {
    this.abort.abort();
    for (const cleanup of this.cleanups) cleanup();
    this.motion?.kill();
    this.story?.kill();
    gsap.killTweensOf(this.caption);
    gsap.set([this.track, this.caption], { clearProps: "all" });
    this.active = 0;
    this.layout();
    this.el.classList.remove("is-flipping");
    delete this.el.dataset.dragging;
  }

  private get isMoving() {
    return this.el.classList.contains("is-flipping");
  }

  private get isReduced() {
    return device.get().isReducedMotion;
  }

  private wrap(index: number) {
    return gsap.utils.wrap(0, this.slides.length, index);
  }

  // ---- places

  /** Puts the slides in their places around the active one, without moving */
  private layout() {
    this.step?.timeline.kill();
    this.step = null;
    this.offset = 0;
    this.assignSlots(this.active);
    gsap.set(this.slides, { clearProps: "all" });
    this.slideWidth = this.slides[this.active].offsetWidth || 1;
  }

  /** `leaving` stays visible although it no longer has a place */
  private assignSlots(active: number, leaving?: HTMLElement) {
    const slots = { [this.wrap(active - 1)]: "prev", [this.wrap(active + 1)]: "next", [active]: "current" };
    this.slides.forEach((slide, i) => {
      const slot = slots[i];
      slide.hidden = !slot && slide !== leaving;
      if (slot) slide.dataset.slot = slot;
      else delete slide.dataset.slot;

      const label = { prev: "Previous slide", next: "Next slide" }[slot];
      if (label) {
        slide.role = "button";
        slide.tabIndex = 0;
        slide.ariaLabel = label;
      } else for (const name of ["role", "tabindex", "aria-label"]) slide.removeAttribute(name);
    });
  }

  // ---- movement

  /** Shows the slides `offset` places away from the active one */
  private show(offset: number) {
    if (!offset && !this.step) return;
    const direction = offset ? (Math.sign(offset) as Direction) : this.step!.direction;
    const distance = Math.min(Math.abs(offset), this.isReduced ? 1 : MAX_SLIDES);
    const isSecondStep = distance > 1;
    const from = this.wrap(this.active + (isSecondStep ? direction : 0));
    if (this.step?.from !== from || this.step.direction !== direction) this.step = this.createStep(from, direction);
    this.step.timeline.progress(isSecondStep ? distance - 1 : distance);
    this.offset = direction * distance;
  }

  private createStep(from: number, direction: Direction): Step {
    this.step?.timeline.kill();
    this.assignSlots(from);
    gsap.set(this.slides, { clearProps: "all" });

    const [leaving, current, coming] = [-direction, 0, direction].map((places) => this.slides[this.wrap(from + places)]);
    gsap.set(this.track, { height: this.track.offsetHeight });
    const trackBox = this.track.getBoundingClientRect();
    const box = leaving.getBoundingClientRect();
    const before = Flip.getState(this.slides);
    gsap.set(leaving, {
      position: "absolute",
      left: box.left - trackBox.left,
      top: box.top - trackBox.top,
      width: box.width,
      height: box.height,
      zIndex: 1,
    });
    this.assignSlots(this.wrap(from + direction), leaving);
    gsap.set(current, { zIndex: 2 });
    gsap.set(coming, { zIndex: 3 });

    const [gone, there] = this.isReduced ? [{ autoAlpha: 0 }, { autoAlpha: 1 }] : [{ scale: 0 }, { scale: 1 }];
    const linear = { duration: 1, ease: "none" };
    const timeline = Flip.from(before, {
      ...linear,
      targets: this.slides.filter((slide) => slide !== leaving),
      paused: true,
      absolute: true,
      onEnter: (slides) => gsap.fromTo(slides, { ...gone, zIndex: 1 }, { ...there, ...linear, zIndex: 1 }),
    });
    timeline.to(leaving, { ...gone, ...linear }, 0);
    return { from, direction, timeline };
  }

  private startMoving() {
    this.motion?.kill();
    this.motion = null;
    this.story?.pause();
    this.el.classList.add("is-flipping");
    this.syncStoryBars();
    gsap.to(this.caption, { opacity: 0, y: 6, duration: this.isReduced ? 0 : 0.1, ease: "power2.out", overwrite: true });
  }

  private glideTo(target: number, options: { duration: number; ease: string }) {
    const position = { offset: this.offset };
    this.motion = gsap.to(position, {
      offset: target,
      ...(this.isReduced ? { duration: 0.25, ease: "power2.out" } : options),
      onUpdate: () => this.show(position.offset),
      onComplete: () => this.settle(target),
    });
  }

  private settle(target: number) {
    this.motion = null;
    this.active = this.wrap(this.active + target);
    this.layout();
    gsap.set(this.track, { clearProps: "height" });
    this.el.classList.remove("is-flipping");
    this.syncPlayers();
    this.restartStory();
    this.showCaption();
  }

  private go(direction: Direction) {
    if (this.isMoving) return;
    this.startMoving();
    this.glideTo(direction, { duration: 0.7, ease: "power3.inOut" });
  }

  private showCaption() {
    this.caption.textContent = this.slides[this.active].dataset.slide!;
    gsap.to(this.caption, { opacity: 1, y: 0, duration: this.isReduced ? 0 : 0.1, ease: "power2.out", overwrite: true });
  }

  // ---- pointer and keyboard

  private onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0 || this.drag) return;
    const { pointerId, clientX: x, clientY: y } = event;
    this.drag = { pointerId, startX: x, startY: y, isActive: false, trail: [{ x, time: performance.now() }] };
    this.hasDragged = false;
    if (this.isMoving) this.catchSlides(this.drag);
  };

  private onPointerMove = (event: PointerEvent) => {
    const { drag } = this;
    if (event.pointerId !== drag?.pointerId) return;
    if (!drag.isActive) {
      const [x, y] = [Math.abs(event.clientX - drag.startX), Math.abs(event.clientY - drag.startY)];
      if (Math.hypot(x, y) < DRAG_THRESHOLD) return;
      if (y >= x) return void (this.drag = null); // the visitor is scrolling the page
      this.startDrag(drag);
    }
    const now = performance.now();
    drag.trail.push({ x: event.clientX, time: now });
    drag.trail = drag.trail.filter(({ time }) => now - time <= TRAIL_TIME);
    this.show((drag.startX - event.clientX) / this.slideWidth);
  };

  private onPointerUp = (event: PointerEvent) => {
    const { drag } = this;
    if (event.pointerId !== drag?.pointerId) return;
    this.drag = null;
    delete this.el.dataset.dragging;
    if (drag.isActive) this.release(drag);
  };

  private startDrag(drag: Drag) {
    drag.isActive = true;
    this.hasDragged = true;
    this.el.dataset.dragging = "";
    this.el.setPointerCapture(drag.pointerId);
    this.startMoving();
  }

  /** Pressed while it is still moving: hold it right there */
  private catchSlides(drag: Drag) {
    this.startDrag(drag);
    if (Math.abs(this.offset) > 1) {
      const direction = Math.sign(this.offset);
      this.active = this.wrap(this.active + direction);
      this.offset -= direction;
    }
    drag.startX += this.offset * this.slideWidth;
  }

  private release({ trail }: Drag) {
    const now = performance.now();
    const recent = trail.filter(({ time }) => now - time <= TRAIL_TIME);
    const [first, last] = [recent[0], recent[recent.length - 1]];
    const velocity = recent.length > 1 ? ((first.x - last.x) / (last.time - first.time || 1)) * 1000 : 0;
    const speed = Math.abs(velocity);

    const direction = Math.sign(this.offset) || 1;
    let distance = Math.abs(this.offset);
    let thrown = this.isReduced ? distance : distance + Math.max(0, velocity * direction) / THROW_SPEED;
    if (distance > MAX_SLIDES - 0.08 && thrown >= MAX_SLIDES + SWIPE_DISTANCE) {
      // Thrown even further: continue from the slide it has reached
      this.active = this.wrap(this.active + direction * MAX_SLIDES);
      this.layout();
      distance = 0;
      thrown -= MAX_SLIDES;
    }
    const isSwipe = thrown >= SWIPE_DISTANCE || speed >= SWIPE_SPEED;
    const target = !isSwipe ? 0 : thrown >= LONG_SWIPE_DISTANCE ? MAX_SLIDES : 1;
    this.glideTo(direction * target, getGlide(Math.abs(target - distance), target, speed >= SWIPE_SPEED ? speed / this.slideWidth : 0));
  }

  private onClick = (event: MouseEvent) => {
    // The end of a drag also counts as a click. A click made with the keyboard has no `detail`.
    if (this.hasDragged && event.detail) {
      event.preventDefault();
      return event.stopPropagation();
    }
    const target = event.target as Element;
    if (target.closest("[data-play]")) this.playWithSound();
    else this.goToSlide(target);
  };

  private onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    if (this.goToSlide(event.target as Element)) event.preventDefault();
  };

  /** Moves if the element is in one of the slides at the side */
  private goToSlide(target: Element) {
    const slot = target.closest<HTMLElement>("[data-slide]")?.dataset.slot;
    if (slot !== "prev" && slot !== "next") return false;
    this.go(slot === "next" ? 1 : -1);
    return true;
  }

  // ---- videos

  private playerIn = (slide: HTMLElement) => (customElements.get("mux-player") ? slide.querySelector<Player>("mux-player") : null);

  private get hasSound() {
    return !!this.slides[this.active].querySelector("[data-interactive]");
  }

  /** Only the slide in the middle plays, silently until its button is pressed */
  private syncPlayers() {
    for (const [i, slide] of this.slides.entries()) {
      const player = this.playerIn(slide);
      if (!player) continue;
      if (i === this.active && this.isInView) {
        player.muted = !this.hasSound;
        player.play().catch(() => undefined);
      } else {
        player.pause();
        player.muted = true;
        delete player.dataset.interactive;
      }
    }
    this.syncPlayButtons();
  }

  private playWithSound() {
    const player = this.playerIn(this.slides[this.active]);
    if (!player || this.isMoving) return;
    player.currentTime = 0;
    player.dataset.interactive = "";
    this.syncPlayers();
    this.syncStory();
  }

  private syncPlayButtons() {
    this.slides.forEach((slide, i) => {
      const button = slide.querySelector<HTMLElement>("[data-play]");
      if (!button) return;
      const isActive = i === this.active && !this.hasSound;
      button.toggleAttribute("data-active", isActive);
      button.tabIndex = isActive ? 0 : -1;
      button.ariaHidden = String(!isActive);
    });
  }

  // ---- stories

  private restartStory() {
    this.story?.kill();
    const bars = this.slides[this.active].querySelectorAll("[data-story-bar]");
    bars.forEach((bar, i) => gsap.set(bar, { scaleX: i < this.active ? 1 : 0 }));
    this.story = gsap.to(bars[this.active], { scaleX: 1, duration: STORY_TIME, ease: "none", paused: true, onComplete: () => this.go(1) });
    this.syncStory();
  }

  private syncStory() {
    this.story?.paused(document.hidden || !this.isInView || this.isMoving || this.hasSound);
    this.syncStoryBars();
  }

  private syncStoryBars() {
    this.slides.forEach((slide, i) => slide.toggleAttribute("data-story-visible", i === this.active && !this.isMoving));
  }
}

/** How the slides move on after they have been let go. `speed` is in slides per second, 0 if it was not swiped. */
function getGlide(distance: number, target: number, speed: number) {
  const { clamp } = gsap.utils;
  if (target > 1) return { duration: clamp(1.15, 2.25, 1.15 + distance * 0.55), ease: "expo.out" };
  const duration = speed && distance ? distance / speed : 0.4 + distance * 0.32;
  return { duration: clamp(0.4, 1.1, duration), ease: "power3.out" };
}
