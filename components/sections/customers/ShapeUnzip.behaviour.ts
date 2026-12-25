import { Behaviour } from "@/lib/behaviour";
import { isBelow } from "@/lib/breakpoints";
import { device, screenSize } from "@/lib/device";
import { observeInView } from "@/lib/in-view";
import { clamp } from "@/lib/maths";
import { scrollState } from "@/lib/smooth-scroll";
import { getRibbons, ribbonAt, traceOpening, traceRibbon, type Place } from "./ribbons";

const ROOM_COLOUR = "#0d2e30";

/** In the order they are drawn: the front ribbons come last */
const ribbons = [
  { part: "back", side: -1, colour: "#f5d451", texture: "1792098387-texture-2-0fa036.webp" },
  { part: "back", side: 1, colour: "#2796f1", texture: "1792098420-texture-4-0b72fb.webp" },
  { part: "front", side: -1, colour: "#fa5d1e", texture: "1793123629-texture-1-9d1aed.webp" },
  { part: "front", side: 1, colour: "#0a6630", texture: "1792098412-texture-3-b389bc.webp" },
] as const;

const starColours = [
  ...["#6a2511", "#532876", "#0c324f", "#fa5d1e", "#a3349b", "#2796f1"],
  ...["#f5d451", "#c88afa", "#9de6ec", "#f5f0ea", "#f9ebfa", "#ecf3f4"],
];
/** How far it has to open or close before the next star falls out */
const STAR_INTERVAL = 0.15;
const STAR_TIME = 1450;

/** From the top reaching the bottom of the screen until it is this many screens further */
const SCROLL_LENGTH = 1.8;

const MAX_PIXEL_RATIO = 1.5;
const MAX_CANVAS_WIDTH = 2880;

export default class ShapeUnzipBehaviour extends Behaviour {
  private room = this.$<HTMLCanvasElement>("[data-room]")!;
  private canvas = this.$<HTMLCanvasElement>("[data-ribbons]")!;
  private stars = this.$("[data-stars]")!;
  private cleanups: (() => void)[] = [];
  private images = new Map<string, HTMLImageElement>();
  /** The textures, already cropped to fill the screen */
  private covers = new Map<string, HTMLCanvasElement>();
  private screen = { width: 0, height: 0 };
  private progress = 0;
  private lastStarAt = 0;
  private lastScroll = NaN;
  private paintedRoom = "";
  private isNearby = true;

  mount() {
    this.screen = measureLargestScreen();
    for (const { texture } of ribbons) this.loadTexture(texture);

    const resizeObserver = new ResizeObserver(() => {
      this.resize();
      this.paint();
    });
    resizeObserver.observe(this.el);
    this.cleanups = [
      () => resizeObserver.disconnect(),
      observeInView(
        this.el,
        (isNearby) => {
          this.isNearby = isNearby;
          this.lastScroll = NaN;
          this.update();
        },
        { rootMargin: "100% 0px", className: "" },
      ),
      scrollState.listen(() => this.update()),
      device.listen(() => this.refresh()),
      screenSize.listen(() => {
        this.screen = measureLargestScreen();
        for (const [name, image] of this.images) this.covers.set(name, cropToScreen(image, this.screen));
        this.refresh();
      }),
    ];
    this.resize();
    this.update();
  }

  unmount() {
    for (const cleanup of this.cleanups) cleanup();
    for (const image of this.images.values()) image.onload = null;
    this.images.clear();
    this.covers.clear();
    this.stars.replaceChildren();
  }

  private loadTexture(name: string) {
    const image = new Image();
    image.onload = () => {
      this.images.set(name, image);
      this.covers.set(name, cropToScreen(image, this.screen));
      this.paint();
    };
    image.src = `/images/${name}`;
  }

  /** On small and touch screens, and with reduced motion, it does not move */
  private get isAlwaysOpen() {
    const { isReducedMotion, isTouchScreen } = device.get();
    return isReducedMotion || isTouchScreen || isBelow("lg");
  }

  private refresh() {
    this.lastScroll = NaN;
    this.resize();
    this.update();
  }

  private update() {
    if (window.scrollY === this.lastScroll) return;
    this.lastScroll = window.scrollY;
    const { innerHeight } = window;
    const scrolled = (innerHeight - this.el.getBoundingClientRect().top) / (innerHeight * SCROLL_LENGTH);
    const progress = this.isAlwaysOpen ? 1 : Math.round(clamp(0, 1, scrolled) * 1000) / 1000;
    const hasMoved = progress !== this.progress;
    this.progress = progress;
    // The textures stay in place while the page scrolls, so it is painted even if the shape is the same
    this.paint();
    if (this.isNearby && hasMoved && !this.isAlwaysOpen && progress > 0.08 && progress < 0.98) this.dropStar();
  }

  // ---- drawing

  private resize() {
    for (const canvas of [this.room, this.canvas]) {
      const width = canvas.clientWidth * Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      const scale = Math.min(width, MAX_CANVAS_WIDTH) / canvas.clientWidth;
      const size = { width: Math.round(canvas.clientWidth * scale), height: Math.round(canvas.clientHeight * scale) };
      if (canvas.width === size.width && canvas.height === size.height) continue;
      Object.assign(canvas, size);
      this.paintedRoom = "";
    }
  }

  private paint() {
    const { canvas, screen } = this;
    const context = canvas.getContext("2d");
    const { width, height } = canvas;
    if (!context || !width || !height || !this.isNearby) return;

    const { spread, frontHeight, backHeight, ...shapes } = getRibbons(canvas.clientWidth);
    const amount = -0.4 + 1.4 * this.progress;
    const shape = { front: ribbonAt(shapes.front, amount), back: ribbonAt(shapes.back, amount) };
    const placeWith =
      (ribbonHeight: number): Place =>
      ([x, y], side) => [width / 2 + side * x * width * spread, y * ribbonHeight * width];
    const place = { front: placeWith(frontHeight), back: placeWith(backHeight) };

    const rect = canvas.getBoundingClientRect();
    const scale = width / canvas.clientWidth;
    context.clearRect(0, 0, width, height);
    for (const { part, side, colour, texture } of ribbons) {
      context.save();
      traceRibbon(context, shape[part], side, place[part]);
      context.clip();
      context.fillStyle = colour;
      context.fillRect(0, 0, width, height);
      const cover = this.covers.get(texture);
      if (cover) context.drawImage(cover, -rect.left * scale, -rect.top * scale, screen.width * scale, screen.height * scale);
      context.restore();
    }

    const roomKey = `${this.progress} ${width} ${height}`;
    const roomContext = this.room.getContext("2d");
    if (!roomContext || this.paintedRoom === roomKey) return;
    this.paintedRoom = roomKey;
    roomContext.clearRect(0, 0, width, height);
    roomContext.fillStyle = ROOM_COLOUR;
    traceOpening(roomContext, shape.back, height, place.back);
    roomContext.fill();
  }

  // ---- stars

  /** A small star falls out of the top of the zipper */
  private dropStar() {
    if (Math.abs(this.progress - this.lastStarAt) < STAR_INTERVAL) return;
    this.lastStarAt = this.progress;

    const between = (min: number, max: number) => min + Math.random() * (max - min);
    const size = between(27.6, 51.6);
    const angle = between(0, 360);
    const spin = between(25, 70) * (Math.random() > 0.5 ? 1 : -1);
    const star = document.createElement("span");
    star.className = "c-shape-unzip_star";
    Object.assign(star.style, {
      backgroundColor: starColours[Math.floor(Math.random() * starColours.length)],
      width: `${size}px`,
      height: `${size}px`,
      left: `${(this.el.clientWidth - size) / 2 + between(-9, 9)}px`,
      top: `${between(2, 8)}px`,
    });
    this.stars.append(star);
    star.animate(
      [
        { translate: "0 0", rotate: `${angle}deg`, scale: 0.35, opacity: 0 },
        { opacity: 1, offset: 0.15 },
        { scale: 1.1, offset: 0.2 },
        { opacity: 1, offset: 0.65 },
        { translate: `${between(-110, 110)}px 240px`, rotate: `${angle + spin}deg`, scale: 0.7, opacity: 0 },
      ],
      STAR_TIME,
    ).onfinish = () => star.remove();
  }
}

/** The screen size with the address bar of a phone browser hidden */
function measureLargestScreen() {
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;inset:0;width:100lvw;height:100lvh;visibility:hidden;pointer-events:none";
  document.documentElement.append(probe);
  const size = { width: probe.offsetWidth || window.innerWidth, height: probe.offsetHeight || window.innerHeight };
  probe.remove();
  return size;
}

/** Draws an image as big as the screen once, so that drawing it on every scroll frame is quick */
function cropToScreen(image: HTMLImageElement, screen: { width: number; height: number }) {
  const canvas = document.createElement("canvas");
  const scale = Math.min(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO), MAX_CANVAS_WIDTH / screen.width);
  canvas.width = Math.round(screen.width * scale);
  canvas.height = Math.round(screen.height * scale);
  const cover = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
  const [width, height] = [image.naturalWidth * cover, image.naturalHeight * cover];
  canvas.getContext("2d")?.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  return canvas;
}
