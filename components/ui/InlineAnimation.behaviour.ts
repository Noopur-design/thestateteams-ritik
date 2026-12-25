import type { ViewModelInstanceNumber } from "@rive-app/webgl2";
import { Behaviour } from "@/lib/behaviour";
import { getRive } from "@/lib/rive";

/** Passes the scroll progress on to the animation as a number from 0 to 100 */
export default class InlineAnimationBehaviour extends Behaviour {
  private abort = new AbortController();
  private input: ViewModelInstanceNumber | null = null;
  private progress: number | null = null;

  mount() {
    const { signal } = this.abort;
    window.addEventListener(
      "inlineTextTimerProgress",
      (event) => {
        const { target, progress } = (event as CustomEvent<{ target: Element; progress: number }>).detail;
        if (target !== this.el) return;
        this.progress = progress;
        this.apply();
      },
      { signal },
    );
    getRive(this.el)?.ready.then((rive) => {
      if (signal.aborted) return;
      this.input = rive.viewModelInstance?.number("scroll") ?? null;
      this.apply();
    }, console.error);
  }

  unmount() {
    this.abort.abort();
    this.input = null;
  }

  private apply() {
    if (this.input && this.progress !== null) this.input.value = this.progress * 100;
  }
}
