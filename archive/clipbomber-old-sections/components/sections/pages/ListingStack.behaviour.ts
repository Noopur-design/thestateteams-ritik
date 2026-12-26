import { Behaviour } from "@/lib/behaviour";
import { breakpoints } from "@/lib/breakpoints";
import { device, screenSize } from "@/lib/device";
import { getInlineVideos } from "@/lib/inline-video";
import { clamp } from "@/lib/maths";
import { scrollState } from "@/lib/smooth-scroll";

type Layer = { el: HTMLElement; height: number; stickyTop: number; marginTop: number };

/** How far the next layer covers this one before its videos stop */
const COVERED = 0.15;

/**
 * Cards stick to the middle of the screen, and each next one slides over the one before it.
 * The covered card shrinks and fades. The CSS variables are used in styles/components/listing-stack.css.
 */
export default class ListingStackBehaviour extends Behaviour {
  private layers: Layer[] = [];
  private frame = 0;
  private cleanups: (() => void)[] = [];
  private readonly query = window.matchMedia(`(width >= ${breakpoints.md}px)`);

  mount() {
    this.setup();
    this.cleanups = [screenSize.listen(this.setup), device.listen(this.setup), scrollState.listen(this.schedule)];
  }

  unmount() {
    this.cleanups.forEach((stop) => stop());
    cancelAnimationFrame(this.frame);
    this.reset();
    this.el.classList.remove("is-active", "is-reduced");
  }

  private get isMoving() {
    return this.query.matches && !device.get().isReducedMotion;
  }

  private setup = () => {
    this.reset();
    this.el.classList.toggle("is-active", this.query.matches);
    this.el.classList.toggle("is-reduced", this.query.matches && !this.isMoving);
    if (!this.query.matches) return;

    this.layers = [...this.el.children].map((child, i) => {
      const el = child as HTMLElement;
      const height = el.offsetHeight;
      const stickyTop = i === 0 ? 0 : Math.max(0, (window.innerHeight - height) / 2);
      el.style.setProperty("--stack-z", `${i + 1}`);
      el.style.setProperty("--stack-top", `${stickyTop}px`);
      return { el, height, stickyTop, marginTop: parseFloat(getComputedStyle(el).marginTop) || 0 };
    });
    this.schedule();
  };

  private reset() {
    for (const { el } of this.layers) {
      for (const name of ["z", "top", "scale", "dim", "opacity", "shift"]) el.style.removeProperty(`--stack-${name}`);
      el.style.pointerEvents = "";
      el.removeAttribute("data-stack-covered");
    }
    this.layers = [];
  }

  private schedule = () => {
    if (!this.isMoving) return;
    this.frame ||= requestAnimationFrame(() => {
      this.frame = 0;
      this.update();
    });
  };

  private update() {
    const covered = this.layers.map((layer, i) => coverProgress(layer, this.layers[i + 1]));
    this.layers.forEach(({ el, height }, i) => {
      const progress = covered[i];
      const isFirst = i === 0;
      const scale = 1 - 0.1 * progress;
      const opacity = (isFirst ? 1 - 0.8 * progress : 1) * (1 - (covered[i + 1] ?? 0));
      // Keeps a strip of the shrunken card in sight above the next one
      const shift = isFirst || !progress ? 0 : -(((1 - scale) * height) / 2 + 50 * progress);
      el.style.setProperty("--stack-scale", `${scale}`);
      el.style.setProperty("--stack-dim", `${isFirst ? 0 : progress}`);
      el.style.setProperty("--stack-opacity", `${opacity}`);
      el.style.setProperty("--stack-shift", `${shift}px`);
      el.style.pointerEvents = opacity < 0.05 ? "none" : "";
      this.setCovered(el, progress >= COVERED);
    });
  }

  private setCovered(el: HTMLElement, isCovered: boolean) {
    if (isCovered === el.hasAttribute("data-stack-covered")) return;
    el.toggleAttribute("data-stack-covered", isCovered);
    for (const video of getInlineVideos(el)) {
      if (isCovered) video.pause();
      else video.play();
    }
  }
}

/** 0 while the next layer is below this one, 1 once it has reached its own place */
function coverProgress(layer: Layer, next?: Layer) {
  if (!next) return 0;
  const from = layer.stickyTop + layer.height + next.marginTop;
  const top = next.el.getBoundingClientRect().top;
  if (from <= next.stickyTop) return top <= next.stickyTop ? 1 : 0;
  return clamp(0, 1, (from - top) / (from - next.stickyTop));
}
