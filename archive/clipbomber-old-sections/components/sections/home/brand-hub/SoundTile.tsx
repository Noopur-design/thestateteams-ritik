"use client";

import type { PointerEvent } from "react";
import { Rive } from "@/components/ui/Rive";
import { getRive } from "@/lib/rive";
import { Tile } from "./Tile";

/** A sound in the audio card. Its icon moves while the mouse is on it. */
export function SoundTile({ name }: { name: string }) {
  const setHover = async (event: PointerEvent, isHovered: boolean) => {
    const rive = await getRive(event.currentTarget)?.ready;
    const hover = rive?.viewModelInstance?.boolean("hoverSoundIcon");
    if (hover) hover.value = isHovered;
  };

  return (
    <Tile className="relative bg-neutral-300" aria-hidden="true" onPointerEnter={(event) => setHover(event, true)} onPointerLeave={(event) => setHover(event, false)}>
      <p className="absolute top-2 right-3 left-3 truncate text-[12px] leading-none text-forest-300">{name}</p>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center pt-2">
        <Rive scene="sound-icon" artboard="sound-icon" stateMachine="sound-icon" renderer="canvas-lite" alignment="center" className="size-[42%]" />
      </div>
    </Tile>
  );
}
