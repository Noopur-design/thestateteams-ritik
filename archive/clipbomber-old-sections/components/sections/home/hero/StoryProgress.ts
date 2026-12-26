import { gsap } from "@/lib/gsap";
import { stories } from "./stories";

const REWIND_TIME = 0.2;

/** The bars at the top of the slide in front. When the bar of the current story is full, it is time for the next one. */
export class StoryProgress {
  private tween: gsap.core.Tween | null = null;

  constructor(
    private slides: HTMLElement[],
    private onFull: () => void,
  ) {}

  get isRunning() {
    return this.tween !== null;
  }

  private bars(index: number) {
    return this.slides[index].querySelectorAll("[data-story-bar]");
  }

  show(index: number | null) {
    this.slides.forEach((slide, i) => slide.toggleAttribute("data-story-visible", i === index));
  }

  /** Fills the bar of a story from the beginning */
  start(index: number) {
    this.stop();
    const bars = this.bars(index);
    bars.forEach((bar, i) => gsap.set(bar, { scaleX: i < index ? 1 : 0 }));
    this.tween = gsap.to(bars[index], {
      scaleX: 1,
      duration: stories[index].seconds,
      ease: "none",
      onComplete: () => {
        this.tween = null;
        this.onFull();
      },
    });
  }

  /** Empties the bar, then starts again. For when a visitor starts playing with the slide. */
  rewind(index: number) {
    this.stop();
    this.tween = gsap.to(this.bars(index)[index], { scaleX: 0, duration: REWIND_TIME, ease: "power2.inOut", onComplete: () => this.start(index) });
  }

  pause() {
    this.tween?.pause();
  }

  resume() {
    this.tween?.resume();
  }

  stop() {
    this.tween?.kill();
    this.tween = null;
  }
}
