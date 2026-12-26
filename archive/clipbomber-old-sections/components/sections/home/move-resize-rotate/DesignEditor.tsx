"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Media } from "@/components/ui/Media";
import { Rive } from "@/components/ui/Rive";
import { useRiveModel, useRiveReveal } from "@/hooks/useRiveModel";
import type { ImageData } from "@/lib/types";
import { BoldIcon, CondensedIcon, RoundedIcon } from "./TypefaceIcons";

const colors = ["#F8ED34", "#22FFB5", "#FF91FB"];

// In the order of the scene, which counts from 1
const typefaces = [
  { label: "Bold sans-serif", Icon: BoldIcon },
  { label: "Condensed display", Icon: CondensedIcon },
  { label: "Rounded sans-serif", Icon: RoundedIcon },
];

/** Rive colors are numbers: opacity, red, green, blue */
const toRiveColor = (hex: string) => parseInt(`FF${hex.slice(1)}`, 16);

/** A photo with animated texts on it, and a panel to change the look. `children` is the text below the photo. */
export function DesignEditor({ photos, children }: { photos: ImageData[]; children: ReactNode }) {
  const [color, setColor] = useState(colors[0]);
  const [typeface, setTypeface] = useState(0);
  const [photo, setPhoto] = useState(0);

  const stage = useRef<HTMLDivElement>(null);
  const model = useRiveModel(stage);
  useRiveReveal(model, stage);

  useEffect(() => {
    const input = model?.color("selectedHexColor");
    if (input) input.value = toRiveColor(color);
  }, [model, color]);

  useEffect(() => {
    const input = model?.number("typefaceIndex");
    if (input) input.value = typeface + 1;
  }, [model, typeface]);

  return (
    <div data-rive-plays-reduced="">
      <div ref={stage} className="grid grid-cols-16 gap-gutter">
        <div className="relative col-span-full aspect-square overflow-hidden rounded-md sm:aspect-726/563 sm:rounded-lg md:col-span-8">
          {photos.map((image, index) => (
            <Media
              key={image.src}
              image={image}
              className={clsx("absolute inset-0", index !== photo && "invisible")}
              sizes="(min-width: 1000px) 50vw, calc(100vw - 40px)"
            />
          ))}
          <Rive
            scene="move-resize-rotate"
            artboard="move-resize-rotate"
            stateMachine="move-resize-rotate"
            artboardMobile="mobile_move-resize-rotate"
            stateMachineMobile="mobile_move-resize-rotate"
            mobileBreakpoint="sm"
            className="relative size-full"
          />
        </div>
      </div>

      <div className="relative mt-fluid-sm grid grid-cols-14 gap-gutter">
        <div className="col-span-full md:col-span-7">
          <div className="max-w-[54ch] md:mt-fluid-sm">{children}</div>
        </div>
        <div className="col-start-10 col-end-15 flex justify-end max-md:hidden md:-mt-fluid-4xl xl:col-start-11">
          <div className="inline-flex w-full justify-end xl:ml-[10%]" data-scroll="" data-scroll-speed="0.2" data-scroll-offset="-80%">
            <div className="flex w-full translate-y-[-20%] flex-col gap-2 rounded-lg bg-neutral-500 p-10 lg:translate-y-[-30%]">
              <Options>
                {colors.map((hex) => (
                  <Option
                    key={hex}
                    aria-label={`Select color ${hex}`}
                    aria-pressed={hex === color}
                    onClick={() => setColor(hex)}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </Options>
              <Options>
                {typefaces.map(({ label, Icon }, index) => (
                  <Option
                    key={label}
                    aria-label={label}
                    aria-pressed={index === typeface}
                    onClick={() => setTypeface(index)}
                    className="bg-neutral-300 text-forest-500"
                  >
                    <Icon />
                  </Option>
                ))}
              </Options>
              <Options>
                {photos.map((image, index) => (
                  <Option
                    key={image.src}
                    aria-label={`Select image ${index + 1}`}
                    aria-pressed={index === photo}
                    onClick={() => setPhoto(index)}
                    className="overflow-hidden"
                  >
                    <Media image={image} className="size-full" sizes="6rem" />
                  </Option>
                ))}
              </Options>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** One white row of the panel */
const Options = ({ children }: { children: ReactNode }) => (
  <div className="@container flex items-center justify-center gap-4 rounded-md bg-white p-4">{children}</div>
);

/** A square button in a row */
const Option = ({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    type="button"
    className={clsx(
      "aspect-square size-[29cqi] cursor-pointer rounded-sm hover:scale-105 motion-safe:transition-transform motion-safe:duration-(--transition-duration-fast) motion-safe:ease-in-out",
      className,
    )}
    {...props}
  />
);
