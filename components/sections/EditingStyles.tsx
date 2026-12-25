import { Check } from "lucide-react";
import { FeatureGrid } from "@/components/sections/FeatureGrid";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { editingStyles } from "@/content/process";

/** The three editing styles from content/process.ts, each with a sample clip */
export const EditingStyles = () => (
  <FeatureGrid
    id="editing-styles"
    title="Three editing styles to start from."
    ratio="4 / 5"
    columns={3}
    features={editingStyles.map(({ name, text, points, video }) => ({
      title: name,
      text,
      media: <InlineVideo video={video} />,
      footer: (
        <ul className="flex list-none flex-col gap-2 p-0">
          {points.map((point) => (
            <li key={point} className="text-lg flex items-start gap-2.5 text-forest-300">
              <Check className="mt-0.5 size-5 shrink-0 text-slate" strokeWidth={1.75} aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      ),
    }))}
  />
);
