import type { ViewModelInstanceBoolean } from "@rive-app/webgl2";
import { Behaviour } from "@/lib/behaviour";
import { isBelow } from "@/lib/breakpoints";
import { getInlineVideos } from "@/lib/inline-video";
import { clamp } from "@/lib/maths";
import { getRive, type RiveInstance } from "@/lib/rive";

/** A value inside a Rive scene */
type SceneValue<T> = { value: T; on: (callback: () => void) => void; off: (callback: () => void) => void } | null | undefined;

/** Plays a hero scene while its slide is in front, and lets the videos and the mouse pointer follow what happens in it */
export default class HeroSceneBehaviour extends Behaviour {
  private slide = this.el.closest<HTMLElement>("[data-hero-carousel-slide]");
  private carousel = this.el.closest<HTMLElement>("[data-hero-carousel]");
  private sceneActive: ViewModelInstanceBoolean | null = null;
  private stopFollowing: (() => void)[] = [];
  private stopReady?: () => void;
  private observer = new MutationObserver(() => this.sync());

  mount() {
    if (this.slide) this.observer.observe(this.slide, { attributes: true, attributeFilter: ["data-slot"] });
    if (this.carousel) this.observer.observe(this.carousel, { attributes: true, attributeFilter: ["class", "data-intro"] });
    const player = getRive(this.el);
    player?.ready.catch(console.error);
    this.stopReady = player?.onReady((rive) => this.connect(rive));
  }

  unmount() {
    this.observer.disconnect();
    this.stopReady?.();
    this.disconnect();
    this.pauseVideos();
  }

  private get isActive() {
    return this.slide?.dataset.slot === "current" && this.carousel?.dataset.intro === "done" && !this.carousel.classList.contains("is-flipping");
  }

  private connect({ viewModelInstance: values }: RiveInstance) {
    this.disconnect();
    if (!values) return;
    const { dataset } = this.el;
    this.sceneActive = values.boolean(`hero${dataset.heroScene}Active`);
    const isMobile = values.boolean("mobileActive");
    if (isMobile) isMobile.value = isBelow("md");

    if (dataset.follows === "captions") {
      this.follow(values.number("activeCaptions"), (language) => {
        dataset.activeCaptions = String(clamp(0, 3, Math.round(language) || 0));
        if (this.isActive) this.playVideos();
      });
    }
    if (dataset.follows === "blur") this.follow(values.boolean("videoBlurred"), (isBlurred) => this.el.toggleAttribute("data-blurred", isBlurred));
    else this.follow(values.string("cursorState"), (cursor) => (dataset.cursorState = cursor));
    this.sync();
  }

  private disconnect() {
    for (const stop of this.stopFollowing.splice(0)) stop();
    this.sceneActive = null;
  }

  /** Calls back now and each time the value changes */
  private follow<T>(value: SceneValue<T>, callback: (value: T) => void) {
    if (!value) return;
    const run = () => callback(value.value);
    value.on(run);
    this.stopFollowing.push(() => value.off(run));
    run();
  }

  private sync() {
    const { isActive, sceneActive } = this;
    if (sceneActive && sceneActive.value !== isActive) sceneActive.value = isActive;
    if (isActive) this.playVideos();
    else this.pauseVideos();
  }

  // ---- videos

  /** Plays all videos. They show the same thing in different versions, so they have to be at the same moment. */
  private playVideos() {
    const videos = this.$$<HTMLVideoElement>("video, mux-video");
    const time = Math.max(0, ...videos.filter((video) => video.paused === false).map((video) => video.currentTime || 0));
    for (const video of videos) {
      if (time > 0 && Math.abs(video.currentTime - time) > 0.05) this.seek(video, time);
    }
    for (const video of getInlineVideos(this.el)) video.play();
  }

  private seek(video: HTMLVideoElement, time: number) {
    const run = () => void (video.currentTime = time);
    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) run();
    else video.addEventListener("loadedmetadata", run, { once: true });
  }

  private pauseVideos() {
    for (const video of getInlineVideos(this.el)) {
      video.pause();
      video.el.classList.remove("is-video-ready"); // shows the still picture again
    }
  }
}
