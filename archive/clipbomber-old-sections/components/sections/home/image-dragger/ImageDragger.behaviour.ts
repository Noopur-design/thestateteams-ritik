import { DropScene } from "../DropScene";
import type { SceneValues, Toggle } from "../RevealScene";

/** The matching value in the scene for each row (data-layer) of the layers panel */
const hoverValues: Record<string, string> = {
  txt1: "hoverTxt1",
  txt2: "hoverTxt2",
  illustration1: "hoverIllustration1",
  illustration2: "hoverIllustration2",
  logo: "hoverLogo",
};

/**
 * An animated cursor drops a picture onto the template, which then comes to life.
 * Pointing at a part of the template highlights its row in the layers panel, and the other way around.
 */
export default class ImageDraggerBehaviour extends DropScene {
  protected readonly revealAt = "-60%";
  protected readonly resetAt = "100%";
  private hovers = new Map<string, Toggle>();

  mount() {
    super.mount();
    for (const row of this.$$("[data-layer]")) {
      const onEnter = () => this.setHover(row, true);
      const onLeave = () => this.setHover(row, false);
      row.addEventListener("pointerenter", onEnter);
      row.addEventListener("pointerleave", onLeave);
      this.stops.push(() => {
        row.removeEventListener("pointerenter", onEnter);
        row.removeEventListener("pointerleave", onLeave);
      });
    }
  }

  protected bindPanel(values: SceneValues) {
    this.setDropTarget(values.toggle("imgDropped"));
    for (const row of this.$$("[data-layer]")) {
      const layer = row.dataset.layer!;
      this.hovers.set(layer, values.toggle(hoverValues[layer]));
      values.follow(hoverValues[layer], (isHovered) => row.toggleAttribute("data-hover", isHovered));
    }
  }

  protected bindDragger(values: SceneValues) {
    this.entrance = values.toggle("revealRive");
    values.follow("imgDropped", this.setDropped);
  }

  private setHover(row: HTMLElement, isHovered: boolean) {
    const hover = this.hovers.get(row.dataset.layer!);
    if (hover) hover.value = isHovered;
  }
}
