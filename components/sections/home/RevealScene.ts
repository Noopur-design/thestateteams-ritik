import type { ViewModelInstance, ViewModelInstanceBoolean } from "@rive-app/webgl2";
import { Behaviour } from "@/lib/behaviour";
import { observeInView } from "@/lib/in-view";
import { getInlineVideos } from "@/lib/inline-video";
import { getRive, type RiveController } from "@/lib/rive";

export type Toggle = ViewModelInstanceBoolean | null;

/** The on/off values inside a Rive scene, which the page can read, change and follow */
export class SceneValues {
  private stops: (() => void)[] = [];

  constructor(private model: ViewModelInstance | null) {}

  toggle(name: string): Toggle {
    return this.model?.boolean(name) ?? null;
  }

  /** Calls back now and each time the value changes */
  follow(name: string, callback: (isOn: boolean) => void) {
    const toggle = this.toggle(name);
    if (!toggle) return;
    const run = () => callback(toggle.value);
    toggle.on(run);
    this.stops.push(() => toggle.off(run));
    run();
  }

  release() {
    for (const stop of this.stops.splice(0)) stop();
  }
}

/** Moves the bottom edge of the area that counts as "on screen" */
const bottomEdge = (distance: string) => `0px 0px ${distance} 0px`;

/**
 * An interactive Rive scene that plays its entrance when it is scrolled into view,
 * and starts over after it has left the screen at the bottom.
 * Put data-scene-stage on the part that has to be in view, if that is not the whole element.
 */
export abstract class RevealScene extends Behaviour {
  /** Where the entrance starts, measured from the bottom of the screen. Negative is above it. */
  protected abstract readonly revealAt: string;
  /** How far below the screen the scene has to go before it starts over */
  protected abstract readonly resetAt: string;
  /** The value that starts the entrance */
  protected entrance: Toggle = null;
  protected players: RiveController[] = [];
  protected stops: (() => void)[] = [];

  private values = new Map<RiveController, SceneValues>();
  private hasEntered = false;
  private needsRestart = false;
  private isVideoOnScreen = false;

  /** Connects the page to a scene. Runs when it has loaded and each time it starts over. */
  protected abstract bind(values: SceneValues, artboard: string): void;

  mount() {
    const stage = this.$("[data-scene-stage]") ?? this.el;
    const edge = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) this.restart();
        else if (entry.boundingClientRect.top >= (entry.rootBounds?.top ?? 0)) this.rewind();
      },
      { rootMargin: bottomEdge(this.resetAt) },
    );
    edge.observe(stage);
    this.stops.push(
      () => edge.disconnect(),
      observeInView(stage, (isInView) => isInView && this.enter(), { rootMargin: bottomEdge(this.revealAt), className: "" }),
    );

    const [video] = getInlineVideos(this.el);
    if (video) {
      const onView = (isInView: boolean) => {
        this.isVideoOnScreen = isInView;
        this.syncVideo();
      };
      this.stops.push(observeInView(video.el, onView, { className: "" }));
    }

    this.players = this.$$("[data-rive]").flatMap((element) => getRive(element) ?? []);
    for (const player of this.players) {
      this.stops.push(player.onReady(() => this.connect(player)));
      player.ready.catch(console.error);
    }
  }

  unmount() {
    for (const stop of this.stops.splice(0)) stop();
    for (const values of this.values.values()) values.release();
  }

  protected startEntrance() {
    if (this.entrance) this.entrance.value = true;
  }

  /** Goes back to the beginning. The scenes themselves follow when they are about to be seen again. */
  protected rewind() {
    this.hasEntered = false;
    this.needsRestart = true;
  }

  protected canPlayVideo() {
    return true;
  }

  protected syncVideo() {
    const [video] = getInlineVideos(this.el);
    if (this.isVideoOnScreen && this.canPlayVideo()) video?.play();
    else video?.pause();
  }

  private enter() {
    if (this.hasEntered) return;
    this.restart();
    this.hasEntered = true;
    this.startEntrance();
  }

  private restart() {
    if (!this.needsRestart) return;
    this.needsRestart = false;
    for (const player of this.players) player.reset();
    for (const player of this.players) this.connect(player);
  }

  private connect(player: RiveController) {
    if (!player.rive) return;
    this.values.get(player)?.release();
    const values = new SceneValues(player.rive.viewModelInstance);
    this.values.set(player, values);
    this.bind(values, player.el.dataset.artboard ?? "");
    if (this.hasEntered) this.startEntrance();
  }
}
