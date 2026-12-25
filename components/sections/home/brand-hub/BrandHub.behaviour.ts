import { Behaviour } from "@/lib/behaviour";
import { isBelow } from "@/lib/breakpoints";
import { prefersReducedMotion, screenSize } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { progressBetween } from "@/lib/maths";
import { smoothScroll } from "@/lib/smooth-scroll";

/** The panel has shrunk to the size of the card at this point of the scroll */
const PANEL_END = 0.35;
const FLIGHT = 0.34;

/** How each asset card flies in: when it starts, how much higher (or lower) it starts, and how far off screen as a part of its width */
const flights = [
  { start: 0.04, y: -600, extra: 0.2 },
  { start: 0.065, y: -440, extra: 0.25 },
  { start: 0.16, y: 280, extra: 0.22 },
  { start: 0.185, y: -200, extra: 0.28 },
  { start: 0.26, y: -280, extra: 0.24 },
  { start: 0.285, y: 140, extra: 0.26 },
];

const panelEase = gsap.parseEase("power1.inOut");
const flightEase = gsap.parseEase("power2.out");

type Box = { x: number; y: number; scaleX: number; scaleY: number };

/** What it takes to put one element exactly on top of another */
function boxBetween(element: Element, target: Element): Box {
  const from = element.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  return { x: to.left - from.left, y: to.top - from.top, scaleX: to.width / (from.width || 1), scaleY: to.height / (from.height || 1) };
}

/**
 * While the section scrolls by, the yellow panel and its label shrink to the card, and the asset cards fly in from the sides.
 * The card holds invisible copies of the panel and the label ("ghosts") that mark where they end up.
 * On small screens and with reduced motion only the ghosts are shown and nothing moves.
 */
export default class BrandHubBehaviour extends Behaviour {
  private abort = new AbortController();
  private stopListening?: () => void;
  private progress = 0;

  private parts = [
    { element: this.$(".c-brand-hub_bg")!, ghost: this.$(".c-brand-hub_bg-ghost")!, box: null as Box | null },
    { element: this.$(".c-brand-hub_label")!, ghost: this.$(".c-brand-hub_label-ghost")!, box: null as Box | null },
  ];
  private cards = this.$$("[data-fly-from]").map((element, index) => ({ element, ...flights[index], startX: 0 }));

  mount() {
    window.addEventListener("brandHubFlip", this.onScroll, { signal: this.abort.signal });
    this.stopListening = screenSize.listen(this.sync);
    this.sync();
  }

  unmount() {
    this.abort.abort();
    this.stopListening?.();
    this.stop();
  }

  private get isAnimated() {
    return !prefersReducedMotion() && !isBelow("md");
  }

  private sync = () => {
    if (!this.isAnimated) return this.stop();
    this.el.classList.add("is-animate");
    this.measure();
    this.render();
    smoothScroll.resize();
  };

  private stop() {
    this.el.classList.remove("is-animate", "is-scrubbing");
    this.clearTransforms();
  }

  private clearTransforms() {
    for (const { element } of [...this.parts, ...this.cards]) element.style.removeProperty("transform");
  }

  private measure() {
    this.clearTransforms();
    for (const part of this.parts) part.box = boxBetween(part.element, part.ghost);
    for (const card of this.cards) {
      const { left, right, width } = card.element.getBoundingClientRect();
      const margin = 16 + width * card.extra;
      card.startX = card.element.dataset.flyFrom === "left" ? -(right + margin) : window.innerWidth - left + margin;
    }
  }

  private onScroll = (event: Event) => {
    const { progress } = (event as CustomEvent<{ progress: number }>).detail;
    if (progress === this.progress) return;
    this.progress = progress;
    if (this.isAnimated) this.render();
  };

  private render() {
    const { progress } = this;
    const shrink = panelEase(progressBetween(0, PANEL_END, progress));
    for (const { element, box } of this.parts) {
      if (!box) continue;
      const scale = [1 + (box.scaleX - 1) * shrink, 1 + (box.scaleY - 1) * shrink];
      element.style.transform = `translate3d(${box.x * shrink}px, ${box.y * shrink}px, 0) scale(${scale})`;
    }
    for (const { element, start, startX, y } of this.cards) {
      const remaining = 1 - flightEase(progressBetween(start, start + FLIGHT, progress));
      element.style.transform = `translate3d(${startX * remaining}px, ${y * remaining}px, 0)`;
    }
    this.el.classList.toggle("is-scrubbing", progress > 0.001 && progress < 0.999);
  }
}
