import { Behaviour } from "./behaviour";
import { prefersReducedMotion } from "./device";
import { observeInView } from "./in-view";
import { motionPaused } from "./motion";

/** A plain <video>, or a <mux-video>, which has one inside */
type MuxVideo = HTMLVideoElement & { nativeEl?: HTMLVideoElement };

const controllers = new WeakMap<Element, InlineVideoController>();

/** The controllers of all <InlineVideo> elements inside a container */
export const getInlineVideos = (container: Element) =>
  [container, ...container.querySelectorAll("[data-inline-video]")].flatMap((element) => controllers.get(element) ?? []);

/** Plays a silent looping video: by itself while on screen, or when told to with data-play-mode="manual" */
export class InlineVideoController extends Behaviour {
  private video: MuxVideo | null = null;
  private stopWatching?: () => void;
  private isUnmounted = false;
  private wantsToPlay = false;
  // Chrome draws videos badly inside elements that move, so there each frame is copied to a canvas
  private canvas: HTMLCanvasElement | null = null;
  private frame = 0;
  private resizeObserver?: ResizeObserver;

  mount() {
    controllers.set(this.el, this);
    this.isUnmounted = false;
    void this.setup();
  }

  unmount() {
    this.isUnmounted = true;
    this.stopWatching?.();
    this.resizeObserver?.disconnect();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.canvas?.remove();
    this.canvas = null;
    this.video = null;
  }

  private async setup() {
    const video = this.$<MuxVideo>("video, mux-video");
    if (video?.localName === "mux-video") {
      await import("@mux/mux-video");
      await customElements.whenDefined("mux-video");
    }
    if (this.isUnmounted || !video) return;
    this.video = video;
    this.video.disableRemotePlayback = true;
    this.showWhenReady(this.video);
    if ("chrome" in window && this.el.closest(".c-rail")) this.setupCanvas();

    if (this.el.dataset.playMode === "manual") {
      if (this.wantsToPlay) this.play();
      return;
    }
    // The still picture stays for visitors who prefer reduced motion
    if (prefersReducedMotion()) return;
    let isInView = false;
    const update = () => (isInView && !this.isCovered && !motionPaused.get() ? this.play() : this.pause());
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

  /** Cards that lie underneath another card in a stack do not need to play */
  private get isCovered() {
    return !!this.el.closest("[data-stack-covered]");
  }

  play() {
    this.wantsToPlay = true;
    if (!this.video || this.isCovered) return;
    this.video.play().catch(() => undefined);
    this.showWhenReady(this.video);
    if (this.canvas && !this.frame) this.copyFrames();
  }

  pause() {
    this.wantsToPlay = false;
    this.video?.pause();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private showWhenReady(video: MuxVideo) {
    const show = () => {
      this.el.classList.add("is-video-ready");
      this.drawFrame();
    };
    if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) show();
    else video.addEventListener("canplay", show, { once: true });
  }

  private setupCanvas() {
    this.el.classList.add("is-canvas-blit");
    this.canvas = document.createElement("canvas");
    this.canvas.dataset.videoBlit = "";
    this.canvas.setAttribute("aria-hidden", "true");
    this.el.append(this.canvas);
    this.resizeObserver = new ResizeObserver(() => {
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(1, Math.round(this.el.clientWidth * dpr));
      this.canvas.height = Math.max(1, Math.round(this.el.clientHeight * dpr));
      this.drawFrame();
    });
    this.resizeObserver.observe(this.el);
  }

  private copyFrames = () => {
    this.drawFrame();
    this.frame = requestAnimationFrame(this.copyFrames);
  };

  private drawFrame() {
    const { canvas } = this;
    const video = this.video?.nativeEl ?? this.video?.shadowRoot?.querySelector("video") ?? this.video;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !video?.videoWidth || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
    const ratios = [canvas.width / video.videoWidth, canvas.height / video.videoHeight];
    const scale = this.el.dataset.objectFit === "cover" ? Math.max(...ratios) : Math.min(...ratios);
    const [width, height] = [video.videoWidth * scale, video.videoHeight * scale];
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(video, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  }
}
