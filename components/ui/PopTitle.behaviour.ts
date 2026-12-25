import { Flip } from "gsap/Flip";
import { Behaviour } from "@/lib/behaviour";
import { device } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { observeInView } from "@/lib/in-view";
import { wait } from "@/lib/maths";
import { preloaderReveal } from "@/lib/page-entrance";

gsap.registerPlugin(Flip);

const AFTER_INTRO = 2400;

export default class PopTitleBehaviour extends Behaviour {
  private abort = new AbortController();
  private stop?: () => void;
  private timeline: gsap.core.Timeline | null = null;
  private timer: number | null = null;

  async mount() {
    const { signal } = this.abort;
    const revealedAt = await preloaderReveal();
    if (revealedAt !== null) await wait(Math.max(0, AFTER_INTRO - (performance.now() - revealedAt)));
    if (signal.aborted) return;
    if (device.get().isReducedMotion) return this.el.classList.add("is-popped");

    this.stop = observeInView(
      this.el,
      (isInView) => {
        if (isInView) return this.schedule();
        this.cancel();
        // Start over if it went out of view at the bottom
        if (this.el.getBoundingClientRect().top >= window.innerHeight) this.reset();
      },
      { className: "is-pop-ready" },
    );
  }

  unmount() {
    this.abort.abort();
    this.stop?.();
    this.cancel();
    this.reset();
  }

  private get isOpen() {
    return this.el.classList.contains("is-popped") || this.el.classList.contains("is-popping");
  }

  private schedule() {
    if (this.isOpen || this.timer !== null) return;
    const delay = Number(this.el.dataset.popDelay) || 0;
    if (!delay) return this.open();
    this.timer = window.setTimeout(() => {
      this.timer = null;
      this.open();
    }, delay * 1000);
  }

  private cancel() {
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = null;
  }

  private reset() {
    this.timeline?.kill();
    this.timeline = null;
    this.el.classList.remove("is-popping", "is-popped");
    gsap.set(this.$$("[data-word], [data-rive-pop-scale]"), { clearProps: "transform" });
  }

  private open() {
    if (this.isOpen) return;
    const words = this.$$("[data-word]");
    const pops = this.$$("[data-rive-pop-scale]");
    const before = Flip.getState(words);
    this.el.classList.add("is-popping"); // gives the animations their space, which moves the words
    this.timeline = gsap.timeline({
      onComplete: () => {
        this.el.classList.replace("is-popping", "is-popped");
        gsap.set(words, { clearProps: "transform" });
      },
    });
    this.timeline.add(Flip.from(before, { duration: 0.7, ease: "power2.inOut" }));
    if (!pops.length) return;
    gsap.set(pops, { scale: 0 });
    this.timeline.to(pops, { scale: 1, duration: 0.65, ease: "back.out(1.7)", stagger: 0.08 }, "-=0.28");
  }
}
