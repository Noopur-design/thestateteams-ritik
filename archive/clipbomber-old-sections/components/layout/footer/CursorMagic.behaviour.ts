import type { ViewModelInstanceBoolean, ViewModelInstanceNumber } from "@rive-app/webgl2";
import { Behaviour } from "@/lib/behaviour";
import { isBelow } from "@/lib/breakpoints";
import { device } from "@/lib/device";
import { observeInView } from "@/lib/in-view";
import { getRive, type RiveInstance } from "@/lib/rive";
import { scrollState } from "@/lib/smooth-scroll";

const EDGE = 50; // px from the edge where the mouse turns back into a normal one
const SCENE_PADDING = 16;
const SCENE_RATIO = 1512 / 1000;

/** Values the Rive scene reads */
type Inputs = {
  mouseX: ViewModelInstanceNumber | null;
  mouseY: ViewModelInstanceNumber | null;
  windowWidth: ViewModelInstanceNumber | null;
  ctaHover: ViewModelInstanceBoolean | null;
  cursor: ViewModelInstanceBoolean | null;
  mobile: ViewModelInstanceBoolean | null;
};

const setValue = <T>(input: { value: T } | null | undefined, value: T) => {
  if (input && input.value !== value) input.value = value;
};

export default class CursorMagicBehaviour extends Behaviour {
  private abort = new AbortController();
  private inputs: Inputs | null = null;
  private rive: RiveInstance | null = null;
  private mouse = { x: 0, y: 0 };
  private isInView = false;
  private isMobile = false;

  mount() {
    if (device.get().isReducedMotion) return;
    this.abort = new AbortController();
    const { signal } = this.abort;
    this.isMobile = isBelow("md");

    window.addEventListener("mousemove", this.onMouseMove, { signal });
    this.el.addEventListener("pointerover", (event) => this.onCta(event, true), { signal });
    this.el.addEventListener("pointerout", (event) => this.onCta(event, false), { signal });
    const stops = [
      scrollState.listen(() => this.isInView && this.sync()),
      observeInView(this.el, (isInView) => {
        this.isInView = isInView;
        if (isInView) this.sync();
        else this.setCursor(false);
      }),
    ];
    const observer = new ResizeObserver(() => {
      this.isMobile = isBelow("md");
      setValue(this.inputs?.mobile, this.isMobile);
      requestAnimationFrame(() => this.sync());
    });
    observer.observe(this.el);
    signal.addEventListener("abort", () => {
      observer.disconnect();
      for (const stop of stops) stop();
    });

    const player = getRive(this.el);
    player?.el.addEventListener("rive-ready", (event) => this.connect((event as CustomEvent<{ rive: RiveInstance }>).detail.rive), { signal });
    player?.ready.then((rive) => !signal.aborted && this.connect(rive), console.error);
  }

  unmount() {
    this.abort.abort();
    this.inputs = this.rive = null;
    delete this.el.dataset.userCursorActive;
  }

  private connect(rive: RiveInstance) {
    const model = rive.viewModelInstance;
    this.rive = rive;
    this.inputs = {
      mouseX: model?.number("riveMouseX") ?? null,
      mouseY: model?.number("riveMouseY") ?? null,
      windowWidth: model?.number("windowWidth") ?? null,
      ctaHover: model?.boolean("ctaHoverActive") ?? null,
      cursor: model?.boolean("userCursorActive") ?? null,
      mobile: model?.boolean("mobileActive") ?? null,
    };
    setValue(this.inputs.mobile, this.isMobile);
    this.sync();
  }

  private onMouseMove = ({ clientX, clientY }: MouseEvent) => {
    this.mouse = { x: clientX, y: clientY };
    if (this.isMobile || !this.isInView) this.setCursor(false);
    else this.sync();
  };

  private onCta(event: PointerEvent, isHovered: boolean) {
    const cta = (event.target as Element).closest("[data-cursor-magic-cta]");
    if (this.isMobile || !cta || cta.contains(event.relatedTarget as Node | null)) return;
    setValue(this.inputs?.ctaHover, isHovered);
  }

  private setCursor(isActive: boolean) {
    this.el.toggleAttribute("data-user-cursor-active", isActive);
    setValue(this.inputs?.cursor, isActive);
  }

  /** Sends the size of the section and the position of the mouse to the scene */
  private sync() {
    const canvas = this.$("canvas");
    if (!canvas || !this.inputs) return;
    const width = this.rive?.artboardWidth || canvas.clientWidth;
    const height = this.rive?.artboardHeight || canvas.clientHeight;
    if (width > 0 && height > 0 && this.inputs.windowWidth) {
      const fitted = Math.min(Math.max(width - SCENE_PADDING, 1), Math.max(height - SCENE_PADDING, 1) * SCENE_RATIO);
      if (Math.abs(this.inputs.windowWidth.value - fitted) >= 0.5) this.inputs.windowWidth.value = fitted;
    }
    if (this.isMobile) {
      setValue(this.inputs.ctaHover, false);
      return this.setCursor(false);
    }
    const rect = canvas.getBoundingClientRect();
    const x = this.mouse.x - rect.left;
    const y = this.mouse.y - rect.top;
    setValue(this.inputs.mouseX, x);
    setValue(this.inputs.mouseY, y);
    this.setCursor(x >= EDGE && y >= EDGE && x <= rect.width - EDGE && y <= rect.height - EDGE);
  }
}
