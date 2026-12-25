import { Behaviour } from "@/lib/behaviour";
import { prefersReducedMotion } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { quietOrInteraction } from "@/lib/load-when";
import { clamp, nextFrame } from "@/lib/maths";
import { preloaderReveal } from "@/lib/page-entrance";
import { SlideTrack } from "./SlideTrack";
import { currentStory } from "./stories";
import { StoryProgress } from "./StoryProgress";

/** The slides fly in this many seconds after the logo intro starts to open */
const AFTER_INTRO = 2.5;
const ENTRANCE_ORDER = ["next", "current", "prev"];

/** Pixels before a press becomes a drag */
const DRAG_THRESHOLD = 10;
/** How many slides one drag can pass */
const DRAG_LIMIT = 2;
/** Only the last moments of a drag count for its speed */
const SPEED_WINDOW_MS = 120;
/** Pixels per second that take the carousel to the next slide, however short the drag was */
const FLICK_SPEED = 280;
/** Part of a slide that has to be passed to go to the next one, and to the one after that */
const TO_NEXT = 0.28;
const TO_SECOND = 1.7;
/** Ignores the click that browsers send after a drag or tap */
const CLICK_DELAY_MS = 80;

type Press = {
  id: number;
  x: number;
  y: number;
  slide: HTMLElement | null;
  /** Set when the left or right edge of the front slide was pressed */
  edge?: string;
  /** Last positions of the pointer, to work out its speed */
  trail: { x: number; time: number }[];
  /** The slide the drag started from */
  origin: number | null;
  listeners: AbortController;
};

type Glide = { duration: number; ease: string };

/** Resolves when the fade between two pages has finished */
async function pageFadedIn() {
  const page = document.querySelector("[data-router-container]");
  while (page?.classList.contains("is-entering")) await nextFrame();
  await nextFrame();
  await Promise.allSettled(page?.getAnimations().map((animation) => animation.finished) ?? []);
}

export default class HeroCarouselBehaviour extends Behaviour {
  private track!: SlideTrack;
  private progress!: StoryProgress;
  private abort = new AbortController();
  private intro: gsap.core.Timeline | null = null;
  private glide: gsap.core.Tween | null = null;
  private press: Press | null = null;
  private ignoreClicksUntil = 0;

  mount() {
    const track = this.$("[data-hero-carousel-track]");
    if (!track) return;
    this.track = new SlideTrack(this.el, track, this.$$("[data-hero-carousel-slide]"));
    this.progress = new StoryProgress(this.track.slides, () => !this.isBusy && this.go(1));
    currentStory.set(this.index);

    const { signal } = this.abort;
    this.el.addEventListener("pointerdown", this.onPointerDown, { signal, capture: true });
    this.el.addEventListener("click", this.onClick, { signal });
    this.el.addEventListener("keydown", this.onKeyDown, { signal });
    this.el.addEventListener("dragstart", (event) => event.preventDefault(), { signal });
    document.addEventListener("visibilitychange", this.onVisibilityChange, { signal });
    void this.start();
  }

  unmount() {
    this.abort.abort();
    this.press?.listeners.abort();
    this.intro?.kill();
    this.glide?.kill();
    this.progress?.stop();
    this.track?.destroy();
    currentStory.set(0);
  }

  private get index() {
    return this.track.indexAt(this.track.position);
  }

  private get isBusy() {
    return this.el.dataset.intro !== "done" || !!this.glide || this.track.isMoving;
  }

  // ---- entrance

  private async start() {
    const { signal } = this.abort;
    if (!prefersReducedMotion()) {
      const revealedAt = await preloaderReveal();
      if (revealedAt === null) await pageFadedIn();
      if (signal.aborted) return;
      await this.flyIn(revealedAt === null ? 0 : AFTER_INTRO - (performance.now() - revealedAt) / 1000);
    }
    this.el.dataset.intro = "done";
    this.track.resumeScenes();
    this.progress.show(this.index);
    // The scenes load at a quiet moment, so the first story starts then too
    await quietOrInteraction();
    if (!signal.aborted && !this.isBusy && !this.progress.isRunning) this.startStory();
  }

  private flyIn(delay: number) {
    const place = ({ dataset }: HTMLElement) => ENTRANCE_ORDER.indexOf(dataset.slot ?? "");
    const slides = this.track.slides.filter((slide) => place(slide) >= 0).sort((a, b) => place(a) - place(b));
    this.el.dataset.intro = "running";
    return new Promise<void>((resolve) => {
      this.intro = gsap
        .timeline({
          delay: Math.max(0, delay),
          onComplete: () => {
            gsap.set(slides, { clearProps: "transform,opacity,visibility" });
            resolve();
          },
        })
        .fromTo(slides, { x: "-20vw" }, { x: 0, duration: 1.4, ease: "expo.out", stagger: 0.13 }, 0)
        .fromTo(slides, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: "power2.out", stagger: 0.13 }, 0);
      if (delay < 0) this.intro.time(-delay);
    });
  }

  // ---- moving to another slide

  private startStory() {
    this.progress.show(this.index);
    this.progress.start(this.index);
    if (document.hidden) this.progress.pause();
  }

  private go(direction: 1 | -1) {
    if (this.isBusy) return;
    this.glideTo(this.track.position + direction, { duration: 0.7, ease: "power3.inOut" });
  }

  private glideTo(target: number, { duration, ease }: Glide) {
    this.progress.stop();
    this.progress.show(null);
    currentStory.set(this.track.indexAt(target));
    const state = { position: this.track.position };
    this.glide = gsap.to(state, {
      position: target,
      ...(prefersReducedMotion() ? { duration: 0.25, ease: "power2.out" } : { duration, ease }),
      onUpdate: () => this.track.moveTo(state.position),
      onComplete: () => {
        this.glide = null;
        this.track.rest();
        this.startStory();
      },
    });
  }

  /** The slides at the sides and the edges of the front slide go to the previous or next one */
  private navigate(slide: HTMLElement | null, edge?: string) {
    const target = slide?.dataset.slot === "current" ? edge : slide?.dataset.slot;
    if (this.isBusy || !target) return;
    this.ignoreClicksUntil = performance.now() + CLICK_DELAY_MS;
    this.go(target === "prev" ? -1 : 1);
  }

  // ---- pointer, mouse and keyboard

  private findPart(event: Event, selector: string) {
    return event.target instanceof Element ? event.target.closest<HTMLElement>(selector) : null;
  }

  private onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0 || this.el.dataset.intro !== "done") return;
    if (this.press) this.endPress();
    const listeners = new AbortController();
    this.press = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      slide: this.findPart(event, "[data-hero-carousel-slide]"),
      edge: this.findPart(event, "[data-hero-edge]")?.dataset.heroEdge,
      trail: [{ x: event.clientX, time: performance.now() }],
      origin: null,
      listeners,
    };
    window.addEventListener("pointermove", this.onPointerMove, { signal: listeners.signal });
    window.addEventListener("pointerup", this.onPointerUp, { signal: listeners.signal });
    window.addEventListener("pointercancel", this.onPointerUp, { signal: listeners.signal });

    if (this.isBusy) this.startDrag(this.press, event.clientX);
    else if (this.findPart(event, "[data-slot=current] [data-hero-scene]")) this.progress.rewind(this.index);
  };

  private onPointerMove = (event: PointerEvent) => {
    const { press } = this;
    if (press?.id !== event.pointerId) return;
    this.addToTrail(press, event.clientX);
    if (press.origin === null) {
      const [dx, dy] = [Math.abs(event.clientX - press.x), Math.abs(event.clientY - press.y)];
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      if (dy >= dx) return this.endPress(); // the visitor is scrolling the page
      this.startDrag(press);
    }
    this.follow(press, event.clientX);
  };

  private onPointerUp = (event: PointerEvent) => {
    const { press } = this;
    if (press?.id !== event.pointerId) return;
    this.addToTrail(press, event.clientX);
    this.endPress();
    if (press.origin !== null) this.release(press, press.origin);
    else if (event.type === "pointerup") this.navigate(press.slide, press.edge);
  };

  // Screen readers and voice control click without using a pointer
  private onClick = (event: MouseEvent) => {
    if (performance.now() < this.ignoreClicksUntil) return;
    this.navigate(this.findPart(event, "[data-hero-carousel-slide]"), this.findPart(event, "[data-hero-edge]")?.dataset.heroEdge);
  };

  private onKeyDown = (event: KeyboardEvent) => {
    const slot = this.findPart(event, "[data-hero-carousel-slide]")?.dataset.slot;
    if ((event.key !== "Enter" && event.key !== " ") || (slot !== "prev" && slot !== "next") || this.isBusy) return;
    event.preventDefault();
    this.go(slot === "prev" ? -1 : 1);
  };

  private onVisibilityChange = () => {
    if (document.hidden) this.progress.pause();
    else if (!this.isBusy) this.progress.resume();
  };

  // ---- dragging

  /** Takes hold of the slides. With `grabbedAt` they were moving, and stay under the pointer where it caught them. */
  private startDrag(press: Press, grabbedAt?: number) {
    const { track } = this;
    this.glide?.kill();
    this.glide = null;
    this.progress.stop();
    this.progress.show(null);
    this.el.dataset.dragging = "";
    this.el.setPointerCapture(press.id);
    track.moveTo(track.position);
    press.origin = track.startHere();
    if (grabbedAt !== undefined) press.x = grabbedAt + (track.position - press.origin) * track.slideWidth;
  }

  private follow(press: Press, x: number) {
    const limit = prefersReducedMotion() ? 1 : DRAG_LIMIT;
    this.track.moveTo((press.origin ?? 0) + clamp(-limit, limit, (press.x - x) / this.track.slideWidth));
  }

  private addToTrail(press: Press, x: number) {
    const time = performance.now();
    press.trail = [...press.trail, { x, time }].filter((point) => time - point.time <= SPEED_WINDOW_MS);
  }

  private endPress() {
    const { press } = this;
    if (!press) return;
    press.listeners.abort();
    if (this.el.hasPointerCapture(press.id)) this.el.releasePointerCapture(press.id);
    delete this.el.dataset.dragging;
    this.press = null;
    if (press.origin !== null) this.ignoreClicksUntil = performance.now() + CLICK_DELAY_MS;
  }

  /** Lets go of the slides: they glide on to the next slide, or further when thrown, or back if they were hardly moved */
  private release({ trail }: Press, origin: number) {
    const [first, last] = [trail[0], trail[trail.length - 1]];
    const velocity = last.time > first.time ? ((first.x - last.x) / (last.time - first.time)) * 1000 : 0;
    const speed = Math.abs(velocity);
    const isReduced = prefersReducedMotion();

    const offset = this.track.position - origin;
    const direction = Math.sign(offset || velocity) || 1;
    const dragged = Math.abs(offset);
    const reach = dragged + (velocity * direction > 0 && !isReduced ? speed / 1100 : 0);

    let steps = 0;
    if (reach >= TO_NEXT || speed >= FLICK_SPEED) steps = !isReduced && reach >= TO_SECOND ? 2 : 1;
    let isLong = steps > 1;
    // A hard throw at the end of a long drag passes even more slides
    const extra = reach - DRAG_LIMIT;
    if (!isReduced && dragged >= DRAG_LIMIT * 0.96 && extra >= TO_NEXT) {
      isLong = extra >= TO_SECOND;
      steps += isLong ? 2 : 1;
    }

    const target = origin + direction * steps;
    const distance = Math.abs(target - this.track.position);
    let duration = isLong ? clamp(1.15, 2.25, 1.15 + distance * 0.55) : clamp(0.4, 1.1, 0.4 + distance * 0.32);
    // Keep the speed of the finger
    if (!isLong && speed >= FLICK_SPEED && distance > 0) duration = clamp(0.4, 1.1, (distance * this.track.slideWidth) / speed);
    this.glideTo(target, { duration, ease: isLong ? "expo.out" : "power3.out" });
  }
}
