import { Behaviour } from "./behaviour";
import { prefersReducedMotion } from "./device";
import { observeInView } from "./in-view";
import { motionPaused } from "./motion";

/** Plays a silent looping video while it is on screen */
export class InlineVideoController extends Behaviour {
  private stopWatching?: () => void;

  mount() {
    const video = this.$<HTMLVideoElement>("video");
    if (!video) return;
    video.disableRemotePlayback = true;
    this.showWhenReady(video);
    // The still picture stays for visitors who prefer reduced motion
    if (prefersReducedMotion()) return;
    let isInView = false;
    const update = () => {
      if (isInView && !motionPaused.get()) video.play().catch(() => undefined);
      else video.pause();
    };
    const stopListening = motionPaused.listen(update);
    const stopObserving = observeInView(
      this.el,
      (value) => {
        isInView = value;
        update();
      },
      // A strip at the edge of the screen is not worth a download
      { className: "", rootMargin: "-10% 0px" },
    );
    this.stopWatching = () => {
      stopListening();
      stopObserving();
    };
  }

  unmount() {
    this.stopWatching?.();
  }

  private showWhenReady(video: HTMLVideoElement) {
    const show = () => this.el.classList.add("is-video-ready");
    if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) show();
    else video.addEventListener("canplay", show, { once: true });
  }
}
