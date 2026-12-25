import { Check, ChevronDown, Eye, Lock, type LucideIcon } from "lucide-react";
import { Media } from "@/components/ui/Media";
import { getImage } from "@/lib/images";

/** The ids are used by ImageDragger.behaviour.ts to highlight the same part in the scene */
const layers = [
  { id: "txt1", name: "Mana Yerba Mate", image: "thumbnail-letter.DHFZLVdH-b2c393.png" },
  { id: "txt2", name: "Tropical Blast", image: "thumbnail-letter.DHFZLVdH-b2c393.png" },
  { id: "illustration1", name: "Flamingo", image: "mana-illustration-01.CJ2YegYi-80cd11.jpg" },
  { id: "illustration2", name: "Tiger", image: "mana-illustration-02.BeiDEzgu-a2d2c5.jpg" },
  { id: "logo", name: "Logo", image: "mana-logo.B9mx9udM-2fc7a6.jpg" },
];

/** The list of layers in a template, as in the editor */
export function LayersPanel() {
  return (
    <div className="flex flex-col overflow-hidden rounded-md bg-white text-forest-300" data-scroll="" data-scroll-speed="0.2">
      <div className="flex items-center justify-between border-b border-grey-300 px-3 py-5">
        <span className="text-md-medium flex items-center gap-2">
          <ChevronDown className="size-4" strokeWidth={1.75} aria-hidden="true" />
          Layers
        </span>
        <span className="text-sm flex items-center gap-2 text-grey-600">
          Show Warning
          <span className="flex size-5.5 items-center justify-center rounded-xs bg-[#FF6791] text-white">
            <Check className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
        </span>
      </div>
      {layers.map(({ id, name, image }) => (
        <div
          key={id}
          className="group flex cursor-pointer items-center justify-between border-b border-grey-300 p-3 transition-colors ease-in-out hover:bg-grey-100 data-hover:bg-grey-100 motion-safe:duration-(--transition-duration-fast)"
          data-layer={id}
        >
          <div className="flex items-center gap-3">
            <div className="size-8 overflow-hidden rounded-xs border border-grey-300">
              <Media image={getImage(image)} sizes="32px" className="size-full" />
            </div>
            <span className="text-md-medium">{name}</span>
          </div>
          <div className="flex items-center gap-1.5 text-grey-600">
            <RowIcon icon={Eye} />
            <RowIcon icon={Lock} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Pops up when its row is pointed at */
function RowIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <div className="inline-flex origin-center scale-0 group-hover:scale-100 group-data-hover:scale-100 motion-safe:transition-transform motion-safe:duration-(--transition-duration-fast) motion-safe:ease-bounce">
      <Icon className="size-4.5" strokeWidth={1.75} aria-hidden="true" />
    </div>
  );
}
