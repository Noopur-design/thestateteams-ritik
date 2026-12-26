import { Behaviour } from "@/lib/behaviour";
import { prefersReducedMotion } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { readyToSplit, splitLines, type SplitLinesResult } from "@/lib/split-lines";

/** Shows the title line by line while the scribble is drawn below its last words */
export default class ListingHeroBehaviour extends Behaviour {
  private abort = new AbortController();
  private timeline?: gsap.core.Timeline;
  private split: SplitLinesResult | null = null;

  async mount() {
    const title = this.$("h1")!;
    gsap.set(title, { opacity: 0 });
    if (prefersReducedMotion()) return this.finish(title);
    try {
      await readyToSplit(this.abort.signal);
    } catch {
      return; // the page has already changed
    }
    this.split = splitLines(title, { ignore: "[data-hero-underline]" });
    if (!this.split) return this.finish(title);

    this.el.classList.add("is-intro-playing", "is-split-lines-playing");
    gsap.set(this.split.el, { opacity: 1 });
    this.timeline = gsap.timeline({ onComplete: () => this.finish(title) });
    this.split.addTo(this.timeline, 0);
    // Looked up again, as splitting the text replaces the elements inside it
    this.timeline.fromTo("[data-hero-underline]", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.55, ease: "power2.out" }, 0.45);
  }

  unmount() {
    this.abort.abort();
    this.timeline?.kill();
    this.split?.revert();
  }

  private finish(title: HTMLElement) {
    this.split?.revert();
    this.split = null;
    gsap.set(title, { clearProps: "opacity" });
    this.el.classList.remove("is-intro-playing", "is-split-lines-playing");
    this.el.classList.add("is-intro-done");
  }
}
