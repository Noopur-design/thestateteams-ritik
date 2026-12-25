import { Flip } from "gsap/Flip";
import { prefersReducedMotion } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { getRive } from "@/lib/rive";

gsap.registerPlugin(Flip);

type Step = { from: number; to: number; timeline: gsap.core.Timeline };

/**
 * Puts the slides in their places (previous, current, next) and moves them between those places.
 * Positions count in slides and may be in between: 1.3 is 30% of the way from slide 1 to slide 2.
 */
export class SlideTrack {
  position: number;
  /** Width of the slide in front */
  slideWidth = 0;
  /** The slide where the movement began */
  private start: number;
  /** The movement between two neighbouring slides that is prepared at the moment */
  private step: Step | null = null;

  constructor(
    private root: HTMLElement,
    private track: HTMLElement,
    readonly slides: HTMLElement[],
  ) {
    const front = slides.findIndex((slide) => slide.dataset.slot === "current");
    this.position = this.start = Math.max(0, front);
    this.place(this.position);
  }

  get isMoving() {
    return this.step !== null;
  }

  /** Slides go round in a circle, so every position has one */
  indexAt(position: number) {
    return gsap.utils.wrap(0, this.slides.length, Math.round(position));
  }

  private at(position: number) {
    return this.slides[this.indexAt(position)];
  }

  /** Counts from the last slide that was passed, and returns it */
  startHere() {
    this.start += Math.trunc(this.position - this.start);
    return this.start;
  }

  moveTo(position: number) {
    const { step } = this;
    const isInStep = step && position >= Math.min(step.from, step.to) && position <= Math.max(step.from, step.to);
    const { from, timeline } = isInStep ? step : this.prepare(position);
    this.position = position;
    timeline.progress(Math.abs(position - from));
  }

  /** Stops at the nearest slide */
  rest() {
    this.position = this.start = this.indexAt(this.position);
    this.reset();
    this.place(this.position);
    gsap.set(this.track, { clearProps: "height" });
    this.root.classList.remove("is-flipping");
    this.resumeScenes();
  }

  /** Lets the Rive scenes follow their size and play again */
  resumeScenes() {
    for (const element of this.root.querySelectorAll("[data-rive]")) getRive(element)?.unfreezeDrawingSurface();
  }

  destroy() {
    this.reset();
    gsap.set(this.track, { clearProps: "height" });
    this.root.classList.remove("is-flipping");
  }

  private reset() {
    this.step?.timeline.kill();
    this.step = null;
    gsap.set(this.slides, { clearProps: "all" });
  }

  /** Builds the animation between the two slides around a position */
  private prepare(position: number): Step {
    const left = Math.floor(position);
    // Always away from where the movement began, so the slide that comes forward can start loading
    const [from, to] = left >= this.start ? [left, left + 1] : [left + 1, left];
    this.reset();
    this.place(from);
    this.slideWidth = this.at(from).offsetWidth;

    if (!this.root.classList.contains("is-flipping")) {
      gsap.set(this.track, { height: this.track.offsetHeight });
      this.root.classList.add("is-flipping");
      for (const element of this.root.querySelectorAll("[data-rive]")) getRive(element)?.freezeDrawingSurface();
    }

    const leaving = this.at(from - (to - from));
    const box = leaving.getBoundingClientRect();
    const trackBox = this.track.getBoundingClientRect();
    const before = Flip.getState(this.slides);
    gsap.set(leaving, {
      position: "absolute",
      left: box.left - trackBox.left,
      top: box.top - trackBox.top,
      width: box.width,
      height: box.height,
      zIndex: 1,
    });
    this.place(to, leaving);
    gsap.set(this.at(from), { zIndex: 2 });
    gsap.set(this.at(to), { zIndex: 3 });

    // One slide shrinks away on one side while another grows on the other side
    const gone = prefersReducedMotion() ? { autoAlpha: 0 } : { scale: 0, transformOrigin: "50% 50%" };
    const there = prefersReducedMotion() ? { autoAlpha: 1 } : { scale: 1 };
    const timeline = Flip.from(before, {
      targets: this.slides.filter((slide) => slide !== leaving),
      paused: true,
      absolute: true,
      duration: 1,
      ease: "none",
      scale: false,
      onEnter: (entering) => gsap.fromTo(entering, { ...gone, zIndex: 1 }, { ...there, duration: 1, ease: "none" }),
    });
    timeline.fromTo(leaving, there, { ...gone, duration: 1, ease: "none" }, 0);

    this.step = { from, to, timeline };
    return this.step;
  }

  /** Gives each slide its place around `position`. `leaving` stays visible without one. */
  private place(position: number, leaving?: HTMLElement) {
    const places = new Map([
      [this.at(position - 1), { slot: "prev", label: "Previous slide" }],
      [this.at(position + 1), { slot: "next", label: "Next slide" }],
      [this.at(position), { slot: "current", label: "" }],
    ]);
    for (const slide of this.slides) {
      const { slot, label } = places.get(slide) ?? {};
      slide.hidden = !slot && slide !== leaving;
      // Tells lib/rive not to load the scene of a slide that is on its way out
      slide.classList.toggle("is-offstage", !slot);
      if (slot) slide.dataset.slot = slot;
      else delete slide.dataset.slot;
      // The slides at the sides work as buttons
      for (const [name, value] of Object.entries({ role: "button", tabindex: "0", "aria-label": label })) {
        if (label && value) slide.setAttribute(name, value);
        else slide.removeAttribute(name);
      }
    }
  }
}
