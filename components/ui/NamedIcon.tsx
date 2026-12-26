import type { LucideProps } from "lucide-react";
import { icons, type IconName } from "@/lib/icons";

/** An icon by its name, see lib/icons.ts */
export const NamedIcon = ({ name, ...props }: LucideProps & { name: IconName }) => {
  const Icon = icons[name];
  return Icon ? <Icon strokeWidth={1.75} aria-hidden="true" {...props} /> : null;
};
