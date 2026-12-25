import { isBelow } from "@/lib/breakpoints";
import { RevealScene, type SceneValues, type Toggle } from "./RevealScene";

/**
 * A scene in two parts: an animated cursor drags a file from one onto the panel on the left, where a video then appears.
 * The video sits in an element with data-drop-video.
 */
export abstract class DropScene extends RevealScene {
  private dropTarget: Toggle = null;
  private isDropped = false;
  private isVideoShown = false;

  protected abstract bindPanel(values: SceneValues): void;
  protected abstract bindDragger(values: SceneValues): void;

  protected bind(values: SceneValues, artboard: string) {
    const isMobile = values.toggle("mobileActive");
    if (isMobile) isMobile.value = isBelow("sm");
    if (artboard.endsWith("left-panel")) this.bindPanel(values);
    else this.bindDragger(values);
  }

  /** The value that tells the panel that the file has been dropped */
  protected setDropTarget(toggle: Toggle) {
    this.dropTarget = toggle;
    this.syncDrop();
  }

  protected setDropped = (isDropped: boolean) => {
    this.isDropped = isDropped;
    this.syncDrop();
  };

  protected rewind() {
    super.rewind();
    this.isDropped = false;
    this.showVideo(false);
  }

  protected canPlayVideo() {
    return this.isVideoShown;
  }

  private syncDrop() {
    if (!this.dropTarget) return;
    this.dropTarget.value = this.isDropped;
    if (this.isDropped) this.showVideo(true);
  }

  private showVideo(isShown: boolean) {
    this.isVideoShown = isShown;
    this.$("[data-drop-video]")?.classList.toggle("invisible", !isShown);
    this.syncVideo();
  }
}
