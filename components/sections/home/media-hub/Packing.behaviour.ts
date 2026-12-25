import { Behaviour } from "@/lib/behaviour";
import { isBelow } from "@/lib/breakpoints";
import { prefersReducedMotion, screenSize } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { observeInView } from "@/lib/in-view";
import { clamp, progressBetween } from "@/lib/maths";
import { scrollState, smoothScroll } from "@/lib/smooth-scroll";

/** Where each photo ends up in the folder (px from the middle), how large and how tilted, so the pile looks untidy */
const PILE = [
  { x: -18, y: 18, size: 1.03, angle: -12 },
  { x: 14, y: 14, size: 0.91, angle: 8 },
  { x: -8, y: 28, size: 1.14, angle: -4 },
  { x: 20, y: 26, size: 0.97, angle: 14 },
  { x: -22, y: 22, size: 0.86, angle: -16 },
  { x: 6, y: 12, size: 1.09, angle: 6 },
  { x: -4, y: 32, size: 0.91, angle: -8 },
  { x: 16, y: 30, size: 1.03, angle: 11 },
  { x: -14, y: 16, size: 0.97, angle: -10 },
  { x: 10, y: 24, size: 0.86, angle: 3 },
  { x: -20, y: 29, size: 1.09, angle: -14 },
  { x: 2, y: 20, size: 0.91, angle: 9 },
  { x: -10, y: 10, size: 1.03, angle: -5 },
  { x: 18, y: 18, size: 0.97, angle: 12 },
  { x: -6, y: 26, size: 1.14, angle: -9 },
  { x: 12, y: 32, size: 0.91, angle: 5 },
];
const PHOTO_SIZE = 0.42; // compared with the pocket of the folder
const CLOSED_AT = 0.92; // progress at which all photos are in and the folder closes
const ROW_DELAY = 0.05; // photos further down leave a little later
const SHOWN_OVER_FOLDER = 0.55; // part of the folder that the photo wall leaves uncovered on small screens

const easeIn = (t: number) => t * t;
const easeInOut = (t: number) => t + (t * t * (3 - 2 * t) - t) * 0.45;

type Photo = {
  el: HTMLElement;
  row: number;
  pile: (typeof PILE)[number];
  /** From its place in the wall to the folder */
  move?: { x: number; y: number; scale: number };
};

/**
 * Moves the photos of the wall into the folder: along with the scroll position on large screens, in one go on small ones.
 * Sends a "packed" event when the folder closes (detail: true) or opens again (detail: false).
 */
export default class PackingBehaviour extends Behaviour {
  private stops: (() => void)[] = [];
  private photos: Photo[] = [];
  private isMobile = false;
  private isClosed = false;
  private isMeasured = false;
  private progress = 0;

  private get tile() {
    return this.$("[data-tile]")!;
  }

  mount() {
    this.start();
  }

  unmount() {
    this.stop();
  }

  private start() {
    this.isMobile = isBelow("md");
    const grid = this.$(this.isMobile ? "[data-grid-mobile]" : "[data-grid]")!;
    this.photos = [...grid.querySelectorAll("[data-column]")]
      .flatMap((column) => [...column.querySelectorAll<HTMLElement>("[data-pack]")].map((el, row) => ({ el, row })))
      .map((photo, index) => ({ ...photo, pile: PILE[index % PILE.length] }));

    if (this.isMobile) this.watchFold();
    if (prefersReducedMotion()) this.setClosed(true);
    else if (this.isMobile) this.playWhenReached();
    else this.followScroll();

    this.stops.push(
      screenSize.listen(() => {
        if (isBelow("md") !== this.isMobile) {
          this.stop();
          this.start();
        } else if (!prefersReducedMotion()) {
          this.isMeasured = false;
          this.show(this.progress);
        }
      }),
    );
  }

  private stop() {
    for (const stop of this.stops.splice(0)) stop();
    this.show(0);
  }

  /** Large screens: the photos follow the scroll position */
  private followScroll() {
    // Called on every scroll, because the columns move at their own speed and so the way to the folder keeps changing
    const update = () => {
      const screen = window.innerHeight;
      // Starts when the tile is still 0.8 screens below the screen
      const distance = screen + clamp(448, 832, screen * 0.7);
      const progress = clamp(0, 1, (screen * 1.8 - this.tile.getBoundingClientRect().top) / distance);
      const isPast = this.isClosed && this.el.getBoundingClientRect().bottom < 0;
      if (!isPast && (progress > 0 || this.progress > 0)) this.show(progress);
    };
    update();
    // The first one is in step with smooth scrolling, the second one runs after the columns have moved
    this.stops.push(scrollState.listen(update));
    window.addEventListener("scroll", update, { passive: true });
    this.stops.push(() => window.removeEventListener("scroll", update));
  }

  /** Small screens: the photos fly in when the tile passes 40% of the screen height, and back out when it returns */
  private playWhenReached() {
    const state = { progress: 0 };
    const tween = gsap.to(state, {
      progress: 1,
      duration: 0.5,
      ease: "none",
      paused: true,
      onUpdate: () => {
        this.el.toggleAttribute("data-packing", state.progress > 0 && state.progress < 1);
        this.show(state.progress);
      },
    });
    const stopWatching = observeInView(this.tile, (isReached) => void (isReached ? tween.play() : tween.reverse()), {
      rootMargin: "10000% 0px -60% 0px",
      className: "",
    });
    this.stops.push(() => {
      stopWatching();
      tween.kill();
      this.el.removeAttribute("data-packing");
    });
  }

  /** Small screens: lets the photo wall cover the tile down to the folder */
  private watchFold() {
    const { tile } = this;
    const folder = this.$("[data-folder]")!;
    const observer = new ResizeObserver(() => {
      const box = folder.getBoundingClientRect();
      const fold = box.bottom - tile.getBoundingClientRect().top - box.height * SHOWN_OVER_FOLDER;
      if (fold <= 0) return;
      this.el.style.setProperty("--media-hub-fold", `${Math.round(fold)}px`);
      this.isMeasured = false;
      smoothScroll.resize();
    });
    observer.observe(tile);
    this.stops.push(() => {
      observer.disconnect();
      this.el.style.removeProperty("--media-hub-fold");
      smoothScroll.resize();
    });
  }

  /** Puts every photo where it belongs at this progress: 0 is on the wall, 1 is in the folder */
  private show(progress: number) {
    this.progress = progress;
    this.setClosed(progress >= CLOSED_AT);
    const ease = this.isMobile ? easeInOut : easeIn;
    const amounts = this.photos.map(({ row }) => ease(progressBetween(row * ROW_DELAY, CLOSED_AT, progress)));

    if (amounts.every((amount) => amount <= 0.001)) this.isMeasured = false;
    else if (!this.isMobile || !this.isMeasured) this.measure();

    this.photos.forEach(({ el, pile, move }, index) => {
      const amount = amounts[index];
      const isPacked = amount > 0.001 && !!move;
      el.classList.toggle("is-packed", isPacked);
      if (!isPacked) return void (el.style.transform = "");
      const scale = 1 - (1 - move.scale) * amount;
      const angle = this.isMobile ? pile.angle * amount : 0;
      el.style.transform = `translate3d(${move.x * amount}px, ${move.y * amount}px, 0) scale(${scale}) rotate(${angle}deg)`;
    });
  }

  private measure() {
    for (const { el } of this.photos) el.style.transform = "";
    const pocket = this.$("[data-pocket]")!.getBoundingClientRect();
    for (const photo of this.photos) {
      const box = photo.el.getBoundingClientRect();
      if (!box.width || !box.height) continue;
      const { x, y, size } = photo.pile;
      const fit = Math.min(pocket.width / box.width, pocket.height / box.height);
      photo.move = {
        x: pocket.left + pocket.width / 2 + x - (box.left + box.width / 2),
        y: pocket.top + pocket.height / 2 + y - (box.top + box.height / 2),
        scale: clamp(0.06, 0.5, fit * PHOTO_SIZE * size),
      };
    }
    this.isMeasured = true;
  }

  private setClosed(isClosed: boolean) {
    if (isClosed === this.isClosed) return;
    this.isClosed = isClosed;
    this.el.dispatchEvent(new CustomEvent("packed", { detail: isClosed }));
  }
}
