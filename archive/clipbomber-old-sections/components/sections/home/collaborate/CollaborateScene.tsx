"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Rive } from "@/components/ui/Rive";
import { useRiveModel, useRiveReveal } from "@/hooks/useRiveModel";

/** The project on the right, and on larger screens its status panel on the left. `children` is the text below. */
export function CollaborateScene({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const project = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const projectModel = useRiveModel(project);
  const panelModel = useRiveModel(panel);
  const [cursor, setCursor] = useState("");
  useRiveReveal(projectModel, stage);

  // Approving the project in one scene also approves it in the other
  useEffect(() => {
    const approved = projectModel?.boolean("triggerCursorApproval");
    const panelApproved = panelModel?.boolean("triggerCursorApproval");
    if (!approved || !panelApproved) return;
    const passOn = () => {
      if (approved.value) panelApproved.value = true;
    };
    passOn();
    approved.on(passOn);
    return () => approved.off(passOn);
  }, [projectModel, panelModel]);

  // The panel says when the mouse is over something that can be clicked
  useEffect(() => {
    const state = panelModel?.string("cursorState");
    if (!state) return;
    const update = () => setCursor(state.value);
    update();
    state.on(update);
    return () => state.off(update);
  }, [panelModel]);

  return (
    <div data-rive-plays-reduced="" className={clsx(cursor === "pointer" && "cursor-pointer")}>
      <div ref={stage} className="grid grid-cols-14 items-end gap-x-gutter">
        <div ref={panel} className="row-start-1 flex aspect-353/727 max-md:hidden md:col-span-4 md:col-start-1">
          <Rive scene="collaborate" artboard="collaborate-phases-ui" stateMachine="collaborate-phases-ui" className="size-full" />
        </div>
        <div ref={project} className="col-span-full row-start-1 flex aspect-339/414 md:col-span-9 md:col-start-6 md:aspect-818/727">
          <Rive
            scene="collaborate"
            artboard="collaborate"
            stateMachine="collaborate"
            artboardMobile="mobile_collaborate"
            stateMachineMobile="mobile_collaborate"
            className="size-full"
          />
        </div>
        <div className="col-span-full row-start-2 max-w-[54ch] max-md:mt-fluid-md md:col-span-9 md:col-start-6 md:mt-fluid-2xl">{children}</div>
      </div>
    </div>
  );
}
