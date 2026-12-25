import { Flip } from "gsap/Flip";
import { gsap } from "@/lib/gsap";
import { RevealScene, type SceneValues, type Toggle } from "../RevealScene";

gsap.registerPlugin(Flip);

const HIDDEN = { autoAlpha: 0, scale: 0.85 };

type MuxVideo = HTMLVideoElement;

/**
 * The scene acts out how a long video is cut into clips. Then the scene gives way to the video, which makes room for a list of chapters.
 * data-split goes from "off" through "opening" to "on"; video-splitter.css has the layout of each.
 */
export default class VideoSplitterBehaviour extends RevealScene {
  protected readonly revealAt = "-60%";
  protected readonly resetAt = "240px";
  private isBlurred: Toggle = null;
  private isSplit: Toggle = null;
  private timeline: gsap.core.Timeline | null = null;
  private activeChapter = 0;

  private video = this.$("[data-splitter-video]")!;
  private panel = this.$("[data-splitter-chapters]")!;
  private chapters = this.$$("[data-chapter-start]");
  private player = this.$<MuxVideo>("mux-video")!;

  mount() {
    super.mount();
    this.chapters.forEach((chapter, index) => {
      const onClick = () => this.play(index);
      chapter.addEventListener("click", onClick);
      this.stops.push(() => chapter.removeEventListener("click", onClick));
    });
    this.player.addEventListener("timeupdate", this.onTimeUpdate);
    this.stops.push(() => this.player.removeEventListener("timeupdate", this.onTimeUpdate));
  }

  unmount() {
    super.unmount();
    this.clear();
  }

  protected bind(values: SceneValues) {
    this.entrance = values.toggle("revealRive");
    this.isBlurred = values.toggle("videoBlurred");
    this.isSplit = values.toggle("splitVideo");
    values.follow("videoBlurred", () => this.syncBlur());
    values.follow("splitVideo", (isSplit) => {
      if (!isSplit) this.close();
      else if (this.state === "off") this.open();
    });
  }

  protected rewind() {
    super.rewind();
    this.clear();
    this.state = "off";
    this.el.dataset.blurred = "false";
    this.highlight(0);
    this.seek(0);
  }

  // ---- chapters

  private onTimeUpdate = () => {
    if (this.state !== "on") return;
    const started = this.chapters.filter((chapter) => this.player.currentTime >= Number(chapter.dataset.chapterStart));
    const current = Math.max(0, started.length - 1);
    if (current !== this.activeChapter) this.highlight(current);
  };

  private highlight(index: number) {
    this.activeChapter = index;
    this.chapters.forEach((chapter, i) => chapter.setAttribute("aria-pressed", String(i === index)));
  }

  private play(index: number) {
    this.highlight(index);
    this.seek(Number(this.chapters[index].dataset.chapterStart));
    this.syncVideo();
  }

  private seek(time: number) {
    const { player } = this;
    const go = () => void (player.currentTime = time);
    if (player.readyState >= HTMLMediaElement.HAVE_METADATA) go();
    else player.addEventListener("loadedmetadata", go, { once: true });
  }

  // ---- opening and closing the list

  private get state() {
    return this.el.dataset.split as "off" | "opening" | "on";
  }
  private set state(state) {
    this.el.dataset.split = state;
  }

  private syncBlur() {
    this.el.dataset.blurred = String(this.state === "off" && !this.isSplit?.value && !!this.isBlurred?.value);
  }

  private open() {
    this.clear();
    const before = Flip.getState(this.video);
    this.state = "opening";
    this.syncBlur();
    gsap.set(this.panel, { autoAlpha: 0 });
    gsap.set(this.chapters, HIDDEN);
    this.timeline = gsap
      .timeline({ onComplete: () => void gsap.set(this.video, { clearProps: "all" }) })
      .add(this.moveVideoFrom(before))
      .to(this.panel, { autoAlpha: 1, duration: 0.35, ease: "power2.out" })
      .to(this.chapters, {
        autoAlpha: 1,
        scale: 1,
        duration: 0.4,
        stagger: 0.08,
        ease: "back.out(1.4)",
        onStart: () => void (this.state = "on"),
      });
  }

  private close() {
    if (this.state === "off") return this.clear();
    this.timeline?.kill();
    const before = Flip.getState(this.video);
    this.timeline = gsap
      .timeline({
        onComplete: () => {
          this.clear();
          this.syncBlur();
        },
      })
      .to(this.chapters, { ...HIDDEN, duration: 0.2, stagger: 0.03, ease: "power2.in" }, 0)
      .to(this.panel, { autoAlpha: 0, duration: 0.2, ease: "power2.in" }, 0)
      .add(() => void (this.state = "off"))
      .add(this.moveVideoFrom(before));
  }

  private moveVideoFrom(before: Flip.FlipState) {
    return Flip.from(before, { duration: 1, ease: "power4.inOut", absolute: true, scale: false });
  }

  /** Stops the animation and removes the styles it left behind */
  private clear() {
    this.timeline?.kill();
    this.timeline = null;
    gsap.set([this.video, this.panel, ...this.chapters], { clearProps: "all" });
  }
}
