import type { Rive } from "@rive-app/webgl2";
import { Behaviour } from "./behaviour";
import { isBelow, type Breakpoint } from "./breakpoints";
import { device, screenSize } from "./device";
import { observeInView } from "./in-view";
import { quietOrInteraction, scheduleLoad, type LoadWhen } from "./load-when";
import { wait } from "./maths";
import { preloaderDismissed } from "./page-entrance";

export type RiveRenderer = "webgl2" | "canvas-lite";

/** A Rive scene, plus parts of the runtime that its types leave out */
type Internals = {
  lastRenderTime: number;
  _needsRedraw: boolean;
  animator?: { advanceIfPaused: () => void; stateMachines: { statesChanged: unknown[]; advanceAndApply: (seconds: number) => void }[] };
};
export type RiveInstance = Omit<Rive, keyof Internals> & Internals;

// ---------------------------------------------------------------- runtime

type Runtime = typeof import("@rive-app/webgl2");
const runtimes = new Map<RiveRenderer, Promise<Runtime>>();

function loadRuntime(renderer: RiveRenderer) {
  let runtime = runtimes.get(renderer);
  if (!runtime) {
    runtime = (async () => {
      // The full renderer is a 2MB download, so it waits for a quiet moment
      if (renderer === "webgl2") await quietOrInteraction();
      const module = (renderer === "webgl2" ? await import("@rive-app/webgl2") : await import("@rive-app/canvas-lite")) as unknown as Runtime;
      module.RuntimeLoader.setWasmUrl(`/rive/${renderer}.wasm`);
      module.RuntimeLoader.setWasmFallbackUrl(`/rive/${renderer}-fallback.wasm`);
      return module;
    })();
    runtimes.set(renderer, runtime);
  }
  return runtime;
}

// Starting several WebGL scenes at once makes the page stutter, so they start one after another
let queue: Promise<unknown> = Promise.resolve();
function enqueue(task: () => Promise<void>) {
  const result = queue.then(async () => {
    await task();
    await wait(80);
  });
  queue = result.catch(() => undefined);
  return result;
}

// ---------------------------------------------------------------- drawing size

const isSafari = () => /safari/i.test(navigator.userAgent) && !/chrome|chromium|crios|fxios|edg|android/i.test(navigator.userAgent);
const MAX_PIXELS_SAFARI = 2_000_000;

function drawingSize(width: number, height: number) {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (isSafari() && w * h * dpr * dpr > MAX_PIXELS_SAFARI) dpr = Math.max(1, Math.sqrt(MAX_PIXELS_SAFARI / (w * h)));
  return { width: Math.max(1, Math.round(w * dpr)), height: Math.max(1, Math.round(h * dpr)), dpr };
}

// ---------------------------------------------------------------- controller

const controllers = new WeakMap<Element, RiveController>();
const MOUSE_EVENTS = ["mousedown", "mousemove", "mouseup", "mouseover", "mouseout"];

/** The controller of a <Rive> element. Pass the element itself or one that contains it. */
export function getRive(container: Element | null | undefined) {
  const element = container?.matches("[data-rive]") ? container : container?.querySelector("[data-rive]");
  return element ? (controllers.get(element) ?? null) : null;
}

/** Loads a Rive scene into a canvas, sizes it, and plays it only while it is on screen */
export class RiveController extends Behaviour {
  canvas: HTMLCanvasElement | null = null;
  rive: RiveInstance | null = null;
  /** Resolves with the scene once it has loaded */
  ready!: Promise<RiveInstance>;

  private resolveReady!: (rive: RiveInstance) => void;
  private rejectReady!: (error: unknown) => void;
  private stops: (() => void)[] = [];
  private stopVisibility?: () => void;
  private resizeObserver?: ResizeObserver;
  private resizeFrame = 0;
  private isMobile = false;
  private isInView = false;
  private isLoaded = false;
  private isFrozen = false;
  private isSuspended = false;
  private lastTouch = 0;
  private generation = 0;

  constructor(el: HTMLElement) {
    super(el);
    this.canvas = this.$<HTMLCanvasElement>("canvas");
    this.resetReady();
    controllers.set(el, this);
  }

  mount() {
    controllers.set(this.el, this);
    this.isMobile = this.checkMobile();
    const { canvas } = this;
    canvas?.addEventListener("webglcontextlost", this.onContextLost);
    canvas?.addEventListener("webglcontextrestored", this.onContextRestored);
    canvas?.addEventListener("touchstart", this.onTouchStart, { capture: true, passive: true });
    for (const name of MOUSE_EVENTS) canvas?.addEventListener(name, this.onMouse, { capture: true });
    this.stops.push(screenSize.listen(this.onScreenChange));
    this.scheduleInit();
  }

  unmount() {
    for (const stop of this.stops.splice(0)) stop();
    const { canvas } = this;
    canvas?.removeEventListener("webglcontextlost", this.onContextLost);
    canvas?.removeEventListener("webglcontextrestored", this.onContextRestored);
    canvas?.removeEventListener("touchstart", this.onTouchStart, { capture: true });
    for (const name of MOUSE_EVENTS) canvas?.removeEventListener(name, this.onMouse, { capture: true });
    this.generation += 1;
    this.destroyInstance();
  }

  // ---- public controls

  /** Calls back once the scene has loaded, and again when a new version of it loads (the one for small screens, for example) */
  onReady(callback: (rive: RiveInstance) => void) {
    const run = () => {
      if (this.rive) callback(this.rive);
    };
    if (this.isLoaded) run();
    this.el.addEventListener("rive-ready", run);
    return () => this.el.removeEventListener("rive-ready", run);
  }

  /** Stops the canvas following its layout size, e.g. while it is being animated */
  freezeDrawingSurface() {
    this.isFrozen = true;
    this.cancelResize();
  }

  unfreezeDrawingSurface() {
    this.isFrozen = false;
    this.cancelResize();
    this.syncSize();
    this.paint();
    this.syncInView();
    this.syncPlayback();
    const { rive } = this;
    requestAnimationFrame(() => {
      if (!this.isConnected || this.rive !== rive || this.isFrozen || this.el.closest("[data-hero-carousel].is-flipping")) return;
      this.syncSize();
      this.paint();
    });
  }

  setPlaybackSuspended(suspended: boolean) {
    if (this.isSuspended === suspended) return;
    this.isSuspended = suspended;
    this.syncPlayback();
  }

  paint() {
    if (!this.rive) return;
    this.rive._needsRedraw = true;
    this.rive.drawFrame();
  }

  /** Draws the first frame of a paused scene */
  paintPausedFrame() {
    this.rive?.animator?.advanceIfPaused();
    this.paint();
  }

  reset(options: Partial<Parameters<Rive["reset"]>[0]> = {}) {
    const { rive } = this;
    if (!rive) return;
    const stateMachine = this.stateMachine;
    rive.stopRendering();
    rive.lastRenderTime = 0;
    rive.reset({
      artboard: this.artboard,
      ...(stateMachine ? { stateMachine } : {}),
      autoplay: false,
      autoBind: this.el.dataset.autoBind === "true",
      ...options,
    } as Parameters<Rive["reset"]>[0]);
    rive.animator?.advanceIfPaused();
    rive._needsRedraw = true;
    this.syncSize();
    this.syncInView();
    this.syncPlayback();
    this.paint();
  }

  async recreate() {
    this.destroyInstance();
    this.resetReady();
    await this.init();
    return this.ready;
  }

  // ---- loading

  private resetReady() {
    this.ready = new Promise((resolve, reject) => {
      this.resolveReady = resolve;
      this.rejectReady = reject;
    });
    this.ready.catch(() => undefined);
  }

  /** Scenes on hero slides that are off to the side wait until their slide comes forward */
  private get isDeferred() {
    if (this.el.hidden) return true;
    const slide = this.el.closest<HTMLElement>("[data-hero-carousel-slide]");
    return !!slide && (slide.hidden || slide.classList.contains("is-offstage") || slide.dataset.slot === "prev" || slide.dataset.slot === "next");
  }

  private scheduleInit() {
    const start = () => {
      const when = (this.el.dataset.loadWhen as LoadWhen) ?? "visible";
      const load = () => {
        if (this.isConnected && !this.isLoaded && !this.isDeferred) void this.init();
      };
      this.stops.push(scheduleLoad(when, load, { element: this.el, rootMargin: this.el.dataset.rootMargin }));
    };
    if (!this.isDeferred) return start();

    const slide = this.el.closest("[data-hero-carousel-slide]");
    if (!slide) return;
    const observer = new MutationObserver(() => {
      if (this.isDeferred) return;
      observer.disconnect();
      start();
    });
    observer.observe(slide, { attributes: true, attributeFilter: ["hidden", "class", "data-slot"] });
    this.stops.push(() => observer.disconnect());
  }

  private async init() {
    const generation = ++this.generation;
    const isStale = () => generation !== this.generation || !this.isConnected;
    if (!this.canvas || !this.isConnected) return;
    const { src, artboard, stateMachine } = this;
    if (!src) return this.rejectReady(new Error("Rive: missing src"));
    const renderer = (this.el.dataset.renderer as RiveRenderer) ?? "webgl2";

    const create = async () => {
      if (renderer === "webgl2") await preloaderDismissed();
      const { Rive, Layout, DrawOptimizationOptions } = await loadRuntime(renderer);
      if (isStale() || !this.canvas) return;
      const { fit = "contain", alignment, autoBind } = this.el.dataset;
      this.prepareCanvas();
      this.rive = new Rive({
        canvas: this.canvas,
        src,
        layout: new Layout({ fit, ...(alignment ? { alignment } : {}) } as ConstructorParameters<typeof Layout>[0]),
        autoplay: false,
        autoBind: autoBind === "true",
        useOffscreenRenderer: true,
        isTouchScrollEnabled: true,
        drawingOptions: DrawOptimizationOptions.DrawOnChanged,
        ...(artboard ? { artboard } : {}),
        ...(stateMachine ? { stateMachine } : {}),
        onLoad: () => {
          if (generation !== this.generation || !this.rive) return;
          this.isLoaded = true;
          this.syncSize();
          this.watchSize();
          this.watchVisibility();
          this.syncInView();
          this.syncPlayback();
          if (!this.isInView) this.paintPausedFrame();
          this.el.classList.add("is-ready");
          this.resolveReady(this.rive);
          this.el.dispatchEvent(new CustomEvent("rive-ready", { detail: { rive: this.rive } }));
        },
        onLoadError: () => {
          if (generation === this.generation) this.rejectReady(new Error(`Rive: could not load ${src}`));
        },
      }) as unknown as RiveInstance;
    };

    try {
      await (renderer === "webgl2" ? enqueue(create) : create());
    } catch (error) {
      if (generation === this.generation) this.rejectReady(error);
    }
  }

  private destroyInstance() {
    this.stopVisibility?.();
    this.stopVisibility = undefined;
    this.resizeObserver?.disconnect();
    this.cancelResize();
    this.isFrozen = false;
    this.rive?.cleanup();
    this.rive = null;
    this.isLoaded = false;
    this.isInView = false;
    this.el.classList.remove("is-ready");
  }

  // ---- which scene to show

  private checkMobile() {
    return isBelow((this.el.dataset.mobileBreakpoint as Breakpoint) ?? "md");
  }

  private pick(name: "src" | "artboard" | "stateMachine") {
    return (this.isMobile && this.el.dataset[`${name}Mobile`]) || this.el.dataset[name];
  }

  private get src() {
    return this.pick("src");
  }
  private get artboard() {
    return this.pick("artboard");
  }
  private get stateMachine() {
    return this.pick("stateMachine");
  }

  private onScreenChange = () => {
    const isMobile = this.checkMobile();
    if (isMobile === this.isMobile) return;
    const before = [this.src, this.artboard, this.stateMachine].join();
    this.isMobile = isMobile;
    if (this.isLoaded && before !== [this.src, this.artboard, this.stateMachine].join()) void this.recreate();
  };

  // ---- playback

  private watchVisibility() {
    if (!this.canvas) return;
    this.stopVisibility?.();
    this.stopVisibility = observeInView(this.canvas, (isInView) => {
      this.isInView = isInView;
      this.syncPlayback();
    });
  }

  private syncInView() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    this.isInView = rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
  }

  syncPlayback() {
    const { rive } = this;
    if (!rive) return;
    if (!this.isInView || !this.shouldPlay) return rive.pause();
    const machines = this.stateMachine || rive.stateMachineNames;
    rive.play(machines.length ? machines : undefined);
  }

  private get shouldPlay() {
    if (this.isSuspended) return false;
    const intro = this.el.closest("[data-hero-carousel]")?.getAttribute("data-intro");
    if (intro === "pending" || intro === "running") return false;
    // Scenes that visitors operate themselves still work with reduced motion on
    if (device.get().isReducedMotion && !this.el.closest("[data-hero-carousel], [data-rive-plays-reduced]")) return false;
    return this.el.dataset.autoplay !== "false";
  }

  // ---- canvas size

  private prepareCanvas() {
    const { canvas } = this;
    if (!canvas?.clientWidth || !canvas.clientHeight) return;
    const size = drawingSize(canvas.clientWidth, canvas.clientHeight);
    if (canvas.width !== size.width) canvas.width = size.width;
    if (canvas.height !== size.height) canvas.height = size.height;
  }

  private watchSize() {
    if (!this.canvas) return;
    this.resizeObserver?.disconnect();
    this.resizeObserver = new ResizeObserver(() => {
      if (this.isFrozen || !this.rive || this.resizeFrame) return;
      this.resizeFrame = requestAnimationFrame(() => {
        this.resizeFrame = 0;
        if (!this.isFrozen) this.syncSize();
      });
    });
    this.resizeObserver.observe(this.canvas);
  }

  private cancelResize() {
    cancelAnimationFrame(this.resizeFrame);
    this.resizeFrame = 0;
  }

  private syncSize() {
    const { canvas, rive } = this;
    if (!canvas?.clientWidth || !canvas.clientHeight || !rive) return;
    const { clientWidth, clientHeight } = canvas;
    const size = drawingSize(clientWidth, clientHeight);
    const isResized = canvas.width !== size.width || canvas.height !== size.height;
    if (isResized) {
      canvas.width = size.width;
      canvas.height = size.height;
    }
    if (isResized || rive.devicePixelRatioUsed !== size.dpr) {
      rive.devicePixelRatioUsed = size.dpr;
      rive.resizeToCanvas();
    }
    if (this.syncArtboardSize(clientWidth, clientHeight) || isResized) this.paint();
  }

  /** With fit="layout" the artboard itself takes the size of the canvas */
  private syncArtboardSize(width: number, height: number) {
    const { rive } = this;
    if (!rive || String(rive.layout.fit) !== "layout") return false;
    const scale = rive.layout.layoutScaleFactor || 1;
    if (rive.artboardWidth === width / scale && rive.artboardHeight === height / scale) return false;
    rive.artboardWidth = width / scale;
    rive.artboardHeight = height / scale;
    return true;
  }

  // ---- browser quirks

  private onContextLost = (event: Event) => {
    event.preventDefault();
    this.isLoaded = false;
  };

  private onContextRestored = () => void this.recreate();

  // Touch screens send a fake mouse event after each tap, which would trigger scenes twice
  private onTouchStart = () => {
    this.lastTouch = performance.now();
  };

  private onMouse = (event: Event) => {
    if (performance.now() - this.lastTouch <= 1000) event.stopImmediatePropagation();
  };
}
