import { prefersReducedMotion } from "@/lib/device";
import { RevealScene, type SceneValues } from "./RevealScene";

const ENTRANCE_SECONDS = 6;
const FRAME = 1 / 60;

export default class PromptBarBehaviour extends RevealScene {
  protected readonly revealAt = "-20%";
  protected readonly resetAt = "240px";

  protected bind(values: SceneValues) {
    this.entrance = values.toggle("revealRive");
  }

  protected startEntrance() {
    super.startEntrance();
    if (this.entrance && prefersReducedMotion()) this.skipToEnd();
  }

  /** With reduced motion the scene stands still, showing how it looks after the entrance */
  private skipToEnd() {
    for (const player of this.players) {
      player.setPlaybackSuspended(true);
      for (const machine of player.rive?.animator?.stateMachines ?? []) {
        for (let time = 0; time < ENTRANCE_SECONDS; time += FRAME) machine.advanceAndApply(FRAME);
      }
      player.paint();
    }
  }
}
