import { DropScene } from "../DropScene";
import type { SceneValues, Toggle } from "../RevealScene";

/** The panel asks for videos, an animated cursor drags them over from the other side, and the panel shows the result */
export default class VideoDraggerBehaviour extends DropScene {
  protected readonly revealAt = "-20%";
  protected readonly resetAt = "-20%";
  private dragTarget: Toggle = null;
  private isDragging = false;

  protected bindPanel(values: SceneValues) {
    this.entrance = values.toggle("revealRive");
    this.setDropTarget(values.toggle("videoDropped"));
    values.follow("dragVideos", (isDragging) => {
      this.isDragging = isDragging;
      this.syncDrag();
    });
  }

  protected bindDragger(values: SceneValues) {
    this.dragTarget = values.toggle("dragVideos");
    this.syncDrag();
    values.follow("videoDropped", this.setDropped);
  }

  private syncDrag() {
    if (this.dragTarget) this.dragTarget.value = this.isDragging;
  }
}
