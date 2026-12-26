import type { ViewModelInstanceBoolean } from "@rive-app/webgl2";
import { Behaviour } from "@/lib/behaviour";
import { observeInView } from "@/lib/in-view";
import { getRive } from "@/lib/rive";

/** Starts the scene once it is well on screen */
export default class MakeItTogetherBehaviour extends Behaviour {
  private stops: (() => void)[] = [];

  mount() {
    let hasBeenSeen = false;
    let revealed: ViewModelInstanceBoolean | null = null;
    const reveal = () => {
      if (hasBeenSeen && revealed) revealed.value = true;
    };
    const stopView = observeInView(
      this.el,
      (isInView) => {
        hasBeenSeen ||= isInView;
        reveal();
      },
      { rootMargin: "0px 0px -60% 0px", className: "" },
    );
    const stopRive = getRive(this.el)?.onReady((rive) => {
      revealed = rive.viewModelInstance?.boolean("revealRive") ?? null;
      reveal();
    });
    this.stops = [stopView, ...(stopRive ? [stopRive] : [])];
  }

  unmount() {
    for (const stop of this.stops.splice(0)) stop();
  }
}
