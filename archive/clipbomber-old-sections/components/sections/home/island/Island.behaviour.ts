import { CustomEase } from "gsap/CustomEase";
import { Behaviour } from "@/lib/behaviour";
import { isBelow } from "@/lib/breakpoints";
import { prefersReducedMotion, screenSize } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { progressBetween } from "@/lib/maths";
import { preloaderDismissed } from "@/lib/page-entrance";
import { scrollState } from "@/lib/smooth-scroll";
import { currentStory, stories } from "../hero/stories";

gsap.registerPlugin(CustomEase);

type Mode = "phrase" | "timeline";

const MORPH_TIME = 0.6;
/** Where the parts of the timeline start on the page, and where it disappears */
const SECTION_STARTS = ["[data-hero-carousel]", "[data-island-section=create]", "[data-island-section=collaborate]", "[data-island-hide]"];

export default class IslandBehaviour extends Behaviour {
  private shell = this.$("[data-island-shell]")!;
  private phrase = this.$("[data-island-phrase]")!;
  private contents = this.$$("[data-island-copy], [data-island-tools]");
  private timeline = this.$("[data-island-timeline]")!;
  private indicator = this.$("[data-island-indicator]")!;
  private marker = this.$("[data-island-marker]")!;
  private ticks = this.$$("[data-island-tick]");
  private labels = this.$$("[data-island-label]");

  private mode: Mode = "phrase";
  /** The current part of the timeline */
  private section = 0;
  private morph: gsap.core.Timeline | null = null;
  private entrance: gsap.core.Timeline | null = null;
  private stops: (() => void)[] = [];
  private isUnmounted = false;

  mount() {
    this.stops.push(
      currentStory.listen(this.updateStatus),
      scrollState.listen(this.update),
      screenSize.listen(() => {
        this.update();
        this.moveIndicator(true);
      }),
    );
    this.update();
    this.moveIndicator(true);
    this.updateStatus();
    void this.appear();
  }

  unmount() {
    this.isUnmounted = true;
    for (const stop of this.stops.splice(0)) stop();
    this.morph?.kill();
    this.entrance?.kill();
    gsap.killTweensOf([this.phrase, this.timeline, this.indicator]);
  }

  // ---- entrance

  private async appear() {
    await preloaderDismissed();
    if (this.isUnmounted) return;
    this.update();
    const { width, height } = this.phrase.getBoundingClientRect();
    if (prefersReducedMotion() || !width) return this.settle();

    // A dot that grows into the pill
    this.entrance = gsap
      .timeline({
        onComplete: () => {
          this.entrance = null;
          gsap.set(this.phrase, { clearProps: "width,overflow,transform" });
          gsap.set(this.contents, { clearProps: "opacity,visibility" });
          this.settle();
          this.update();
        },
      })
      .fromTo(this.phrase, { width: height, overflow: "hidden", scale: 0 }, { scale: 1, duration: 0.32, ease: "power3.out" })
      .to(this.phrase, { width, duration: 0.63, ease: CustomEase.create("island", "0.45,0,0.2,1") })
      .fromTo(this.contents, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.32, ease: "power2.out", stagger: { each: 0.16, from: "end" } }, 0.56);
    this.el.dataset.ready = "";
  }

  /** From now on it fades by itself when it is hidden or shown */
  private settle() {
    this.el.dataset.ready = "";
    void this.el.offsetWidth;
    this.el.dataset.settled = "";
  }

  // ---- following the page

  private update = () => {
    const starts = SECTION_STARTS.map((selector) => document.querySelector(selector)?.getBoundingClientRect());
    const hero = starts[0];
    if (!hero || starts.includes(undefined)) return;
    const { top, height } = this.el.getBoundingClientRect();
    const middle = top + height / 2;
    const isAtHero = hero.bottom >= top || (hero.top >= 0 && hero.bottom > 0);
    const isPast = middle >= starts[3]!.top;

    // Small screens have no timeline
    const isSmall = isBelow("sm");
    this.el.toggleAttribute("data-hidden", isSmall ? !isAtHero : isPast);
    if (!this.morph) this.setMode(isSmall || isAtHero ? "phrase" : "timeline");

    const next = starts.findIndex((start, i) => i > 0 && middle <= start!.top);
    const section = isPast || next < 0 ? 2 : next - 1;
    const progress = isPast ? 1 : (section + progressBetween(starts[section]!.top, starts[section + 1]!.top, middle)) / 3;
    this.placeMarker(progress);
    if (section === this.section) return;
    this.section = section;
    this.moveIndicator(prefersReducedMotion() || !!this.morph);
    this.updateStatus();
  };

  private placeMarker(progress: number) {
    this.marker.style.left = `${progress * 100}%`;
    const { left, width } = this.marker.getBoundingClientRect();
    for (const tick of this.ticks) {
      const box = tick.getBoundingClientRect();
      tick.classList.toggle("is-passed", left + width / 2 >= box.left + box.width / 2);
    }
  }

  /** Cuts the light row off around the label of the current part */
  private moveIndicator(instant: boolean) {
    const { offsetLeft, offsetWidth } = this.labels[this.section];
    gsap.to(this.indicator, {
      "--from": `${offsetLeft}px`,
      "--to": `${this.timeline.clientWidth - offsetLeft - offsetWidth}px`,
      duration: instant ? 0 : 0.45,
      ease: "power3.out",
      overwrite: true,
    });
  }

  /** For screen readers */
  private updateStatus = () => {
    const status = this.$("[data-island-status]")!;
    status.textContent = this.mode === "timeline" ? this.labels[this.section].textContent : `Create ${stories[currentStory.get()].phrase}`;
  };

  // ---- phrase or timeline

  private setMode(mode: Mode) {
    if (mode === this.mode) return;
    const { shell, phrase, timeline } = this;
    const before = { width: shell.offsetWidth, height: shell.offsetHeight };
    this.mode = mode;
    this.el.dataset.mode = mode;
    timeline.ariaHidden = mode === "phrase" ? "true" : null;
    this.updateStatus();
    const visible = { phrase: { autoAlpha: mode === "phrase" ? 1 : 0 }, timeline: { autoAlpha: mode === "timeline" ? 1 : 0 } };

    if (!("ready" in this.el.dataset) || this.entrance || prefersReducedMotion()) {
      gsap.set(phrase, visible.phrase);
      gsap.set(timeline, visible.timeline);
      return;
    }
    const after = { width: shell.offsetWidth, height: shell.offsetHeight };
    // Meanwhile both fill the changing pill
    gsap.set([phrase, timeline], { position: "absolute", inset: 0, width: "100%", height: "100%" });
    const fade = { duration: MORPH_TIME * 0.75, ease: "power2.out" };
    this.morph = gsap
      .timeline({
        onComplete: () => {
          this.morph = null;
          gsap.set(shell, { clearProps: "width,height" });
          gsap.set([phrase, timeline], { clearProps: "position,inset,width,height" });
          this.update();
          this.moveIndicator(true);
        },
      })
      .fromTo(shell, before, { ...after, duration: MORPH_TIME, ease: "elastic.out(1,0.75)", onUpdate: () => this.moveIndicator(true) }, 0)
      .to(phrase, { ...visible.phrase, ...fade }, 0)
      .to(timeline, { ...visible.timeline, ...fade }, 0);
  }
}
