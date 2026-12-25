import { Behaviour } from "@/lib/behaviour";
import { device } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { observeInView } from "@/lib/in-view";
import { pageReady } from "@/lib/page-entrance";
import { scrollState } from "@/lib/smooth-scroll";

const EDGE_GAP = 48;
const DROP = 56;
/** Play anyway if the word has been on screen this long without any scrolling */
const FALLBACK_MS = 1500;

type Point = { x: number; y: number };
type Flight = { offset: Point; progress: number; isPinned: boolean; page?: { start: Point; end: Point } };

// On touch screens the flying word scrolls with the page, in one layer that covers all of it
let stage: HTMLElement | null = null;
let stageObserver: ResizeObserver | null = null;

function sizeStage() {
  if (!stage) return;
  stage.style.width = `${document.documentElement.clientWidth}px`;
  stage.style.height = `${document.documentElement.scrollHeight}px`;
}

function getStage() {
  if (!stage?.isConnected) {
    stage = document.createElement("div");
    stage.className = "c-cursor-word_stage";
    stage.setAttribute("aria-hidden", "true");
    document.body.append(stage);
    stageObserver?.disconnect();
    stageObserver = new ResizeObserver(sizeStage);
    stageObserver.observe(document.documentElement);
  }
  sizeStage();
  return stage;
}

function removeEmptyStage() {
  if (!stage || stage.childElementCount) return;
  stageObserver?.disconnect();
  stage.remove();
  stage = stageObserver = null;
}

export default class CursorWordBehaviour extends Behaviour {
  private word: HTMLElement | null = null;
  private slot: HTMLElement | null = null;
  private fly: { root: HTMLElement; word: HTMLElement; box: HTMLElement; cursor: HTMLElement } | null = null;
  private stops: (() => void)[] = [];
  private stopDevice?: () => void;
  private timeline?: gsap.core.Timeline;
  private flight: Flight | null = null;
  private fallback = 0;
  private abort = new AbortController();

  private isInView = false;
  private isPlaying = false;
  private isDone = false;
  private isPageReady = false;
  private wasAbove = false;
  private forcePlay = false;
  private scrollDirection = 0;
  private followsPage = false;

  private get fromStart() {
    return this.el.dataset.from === "start";
  }
  private get playOnVisible() {
    return this.el.dataset.playOnVisible === "true";
  }

  mount() {
    this.abort = new AbortController();
    this.setup();
    let last = device.get();
    this.stopDevice = device.listen((now) => {
      const changed = now.isReducedMotion !== last.isReducedMotion || now.isTouchOrSmall !== last.isTouchOrSmall;
      last = now;
      if (!changed) return;
      this.teardown();
      this.setup();
    });
  }

  unmount() {
    this.abort.abort();
    this.stopDevice?.();
    this.teardown();
  }

  private setup() {
    this.word = this.$("[data-cursor-word-text] strong");
    this.followsPage = device.get().isTouchOrSmall;
    if (!this.word || device.get().isReducedMotion) return;

    this.slot = document.createElement("span");
    this.slot.className = "c-cursor-word_slot";
    this.word.replaceWith(this.slot);
    this.slot.append(this.word);
    this.arm();

    this.stops.push(
      observeInView(
        this.el,
        (isInView) => {
          this.isInView = isInView;
          if (isInView) this.tryPlay();
        },
        { rootMargin: this.playOnVisible ? "0px" : "0px 0px -35% 0px" },
      ),
      scrollState.listen(({ direction }) => {
        this.scrollDirection = direction;
        this.onScroll();
      }),
    );
    if (!this.playOnVisible) {
      this.stops.push(observeInView(this.el, (isVisible) => (isVisible ? this.startFallback() : this.stopFallback()), { className: "" }));
    }
    if (this.followsPage) {
      const onResize = () => {
        sizeStage();
        if (!this.isPlaying && !this.isDone) this.placeOffScreen();
      };
      window.addEventListener("resize", onResize, { passive: true });
      this.stops.push(() => window.removeEventListener("resize", onResize));
    }
  }

  private teardown() {
    for (const stop of this.stops.splice(0)) stop();
    this.stopFallback();
    this.stopAnimation();
    this.removeFly();
    this.el.classList.remove("is-animating");
    if (this.word && this.slot) this.slot.replaceWith(this.word);
    this.slot = this.word = null;
    this.isInView = this.isDone = this.wasAbove = false;
    this.scrollDirection = 0;
  }

  // ---- when to play

  private get isOnScreen() {
    const { bottom, top } = this.el.getBoundingClientRect();
    return bottom > 0 && top < window.innerHeight;
  }

  private onScroll() {
    const { top, bottom } = this.el.getBoundingClientRect();
    if (bottom <= 0) this.wasAbove = true;
    else if (top >= window.innerHeight) this.wasAbove = false;

    // Scrolled back up past it: get ready to play again
    if ((this.isDone || this.isPlaying) && top >= window.innerHeight) {
      this.stopAnimation();
      this.removeFly();
      this.arm();
      return;
    }
    // Coming back from below: just show the finished text
    const isReturning = !this.playOnVisible && this.scrollDirection === -1 && !this.isPlaying && !this.isDone && this.wasAbove;
    if (isReturning && this.isOnScreen && top < window.innerHeight * 0.65) {
      this.stopAnimation();
      this.finish();
      return;
    }
    if (!this.followsPage) {
      if (this.isPlaying) this.applyFlight();
      else if (!this.isDone) this.placeOffScreen();
    }
    if (this.isOnScreen) this.startFallback();
    else this.stopFallback();
    if (this.scrollDirection === 1 || this.playOnVisible) this.tryPlay();
  }

  private startFallback() {
    if (this.playOnVisible || this.isPlaying || this.isDone || this.fallback) return;
    this.fallback = window.setTimeout(() => {
      this.fallback = 0;
      if (this.isPlaying || this.isDone || !this.isOnScreen) return;
      this.forcePlay = true;
      this.tryPlay();
    }, FALLBACK_MS);
  }

  private stopFallback() {
    window.clearTimeout(this.fallback);
    this.fallback = 0;
    this.forcePlay = false;
  }

  private tryPlay() {
    if (this.isPlaying || this.isDone) return;
    if (!this.isInView && !(this.forcePlay && this.isOnScreen)) return;
    if (this.scrollDirection !== 1 && !this.forcePlay && !this.playOnVisible) return;
    if (this.playOnVisible && !this.isPageReady) {
      pageReady(this.abort.signal).then(
        () => {
          this.isPageReady = true;
          this.tryPlay();
        },
        () => undefined,
      );
      return;
    }
    this.play();
  }

  // ---- the flying copy of the word

  private arm() {
    if (!this.word) return;
    this.stopFallback();
    this.isDone = this.isPlaying = false;
    this.wasAbove = this.el.getBoundingClientRect().bottom <= 0;
    this.el.classList.add("is-animating");
    this.createFly(this.word);
    this.placeOffScreen();
    if (this.isOnScreen) this.startFallback();
  }

  private createFly(source: HTMLElement) {
    this.removeFly();
    const pointer = this.$("[data-cursor-word-pointer]")?.firstElementChild;
    if (!pointer) return;
    const make = (tag: string, className: string) => Object.assign(document.createElement(tag), { className });

    const root = make("div", clsxFly(this.followsPage));
    root.setAttribute("aria-hidden", "true");
    const word = source.cloneNode(true) as HTMLElement;
    word.className = "c-cursor-word_fly-word";
    this.copyTextStyle(word, source);
    const box = make("span", "c-cursor-word_box");
    for (const corner of ["tl", "tr", "bl", "br"]) box.append(make("span", `c-cursor-word_handle c-cursor-word_handle--${corner}`));
    word.append(box);
    const cursor = make("span", "c-cursor-word_cursor");
    cursor.append(pointer.cloneNode(true));
    root.append(word, cursor);
    (this.followsPage ? getStage() : document.body).append(root);
    this.fly = { root, word, box, cursor };
  }

  private removeFly() {
    this.fly?.root.remove();
    this.fly = null;
    removeEmptyStage();
  }

  private copyTextStyle(target: HTMLElement, source: HTMLElement) {
    const { font, letterSpacing, color, lineHeight } = getComputedStyle(source);
    const parent = source.parentElement;
    Object.assign(target.style, { font, letterSpacing, color, lineHeight: parent ? getComputedStyle(parent).lineHeight : lineHeight });
  }

  private get flyPosition(): Point {
    const root = this.fly?.root ?? null;
    return { x: Number(gsap.getProperty(root, "x")) || 0, y: Number(gsap.getProperty(root, "y")) || 0 };
  }

  /** Where the copy has to be to sit exactly on the real word */
  private get landingPosition(): Point {
    if (!this.fly || !this.word) return { x: 0, y: 0 };
    const to = this.word.getBoundingClientRect();
    if (this.followsPage) gsap.set(this.fly.root, { x: to.left + window.scrollX, y: to.top + window.scrollY });
    const { x, y } = this.flyPosition;
    const from = this.fly.word.getBoundingClientRect();
    return { x: x + to.left - from.left, y: y + to.top - from.top };
  }

  private placeOffScreen() {
    if (!this.fly) return;
    const { root, word, box, cursor } = this.fly;
    const { y } = this.landingPosition;
    const scrollX = this.followsPage ? window.scrollX : 0;
    const x = this.fromStart ? scrollX - (word.getBoundingClientRect().width + EDGE_GAP) : scrollX + window.innerWidth + EDGE_GAP;
    gsap.set(root, { x, y: y + (this.fromStart ? -DROP : DROP), autoAlpha: 1 });
    gsap.set(cursor, { clearProps: "scale,transform", transformOrigin: "50% 50%" });
    gsap.set([word, box], { autoAlpha: 1 });
  }

  private applyFlight() {
    if (!this.flight || !this.fly) return;
    const { offset, isPinned, page } = this.flight;
    const progress = isPinned ? 1 : this.flight.progress;
    if (page) {
      const { start, end } = page;
      gsap.set(this.fly.root, { x: start.x + (end.x - start.x) * progress, y: start.y + (end.y - start.y) * progress });
      return;
    }
    // The real word moves as the page scrolls, so keep aiming at it
    const { x, y } = this.landingPosition;
    gsap.set(this.fly.root, { x: x + offset.x * (1 - progress), y: y + offset.y * (1 - progress) });
  }

  private play() {
    if (!this.fly || !this.word) return;
    const { root, word, box, cursor } = this.fly;
    this.isPlaying = true;
    this.wasAbove = false;
    this.stopFallback();
    this.copyTextStyle(word, this.word);
    this.placeOffScreen();

    const start = this.flyPosition;
    const end = this.landingPosition;
    this.flight = { offset: { x: start.x - end.x, y: start.y - end.y }, progress: 0, isPinned: false, page: this.followsPage ? { start, end } : undefined };
    gsap.set(root, start);
    gsap.set(cursor, { scale: 1, transformOrigin: "50% 50%" });

    const { flight } = this;
    this.timeline = gsap
      .timeline({ onComplete: () => this.finish() })
      .to(flight, {
        progress: 1,
        duration: 1,
        ease: "power3.out",
        onUpdate: () => this.applyFlight(),
        onComplete: () => {
          flight.isPinned = true;
          this.applyFlight();
        },
      })
      .to({}, { duration: 0.15, onUpdate: () => this.applyFlight() })
      .add(() => {
        // Swap the copy for the real word
        gsap.set(word, { autoAlpha: 0 });
        this.el.classList.remove("is-animating");
      })
      .to(box, { autoAlpha: 0, duration: 0.25, ease: "power2.out" }, "<")
      .to(cursor, { scale: 0, duration: 0.28, ease: "power2.in", transformOrigin: "50% 50%" }, "-=0.05");
  }

  private stopAnimation() {
    this.timeline?.kill();
    this.timeline = undefined;
    this.isPlaying = false;
    this.flight = null;
  }

  private finish() {
    this.stopFallback();
    this.stopAnimation();
    this.removeFly();
    this.isDone = true;
    this.wasAbove = false;
    this.el.classList.remove("is-animating");
  }
}

const clsxFly = (followsPage: boolean) => (followsPage ? "c-cursor-word_fly c-cursor-word_fly--page" : "c-cursor-word_fly");
