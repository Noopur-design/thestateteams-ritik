import clsx from "clsx";
import type { LucideIcon } from "lucide-react";
import type { ButtonHTMLAttributes, ComponentType, SVGProps } from "react";
import { buttonBase } from "./Button";
import { Link, type LinkProps } from "./Link";

const variants = {
  forest:
    "text-[var(--button-rounded-fg,var(--color-white))] before:bg-[var(--button-rounded-bg,var(--color-forest-500))] after:bg-[color-mix(in_srgb,var(--button-rounded-bg,var(--color-forest-500)),black_15%)]",
  white: "text-black before:bg-white white:before:bg-neutral-300 after:bg-[color-mix(in_srgb,var(--color-white),black_10%)]",
  orange: "text-white before:bg-orange after:bg-[color-mix(in_srgb,var(--color-orange),black_15%)]",
};

const fast = "before:duration-[var(--transition-duration-fast)] after:duration-[var(--transition-duration-fast)]";
const normal = "before:duration-[var(--transition-duration)] after:duration-[var(--transition-duration)]";
const hoverSmall = "md:[@media(hover:hover)]:hover:before:scale-110 md:[@media(hover:hover)]:hover:after:scale-110";
const hoverLarge =
  "md:[@media(hover:hover)]:hover:before:scale-107 md:[@media(hover:hover)]:hover:after:scale-107 md:[@media(hover:hover)]:hover:after:opacity-100";

const sizes = {
  sm: { base: `size-[var(--button-size-sm)] p-1.5 after:scale-0 ${fast}`, hover: hoverSmall },
  md: { base: `size-[var(--button-size-md)] p-3.5 after:scale-95 after:opacity-0 ${fast}`, hover: hoverLarge },
  lg: { base: `size-[var(--button-size-lg)] p-4 after:scale-95 after:opacity-0 ${normal}`, hover: hoverLarge },
};

type Style = {
  icon: LucideIcon | ComponentType<SVGProps<SVGSVGElement>>;
  /** Read out by screen readers */
  label?: string;
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  className?: string;
  iconClassName?: string;
};

type Props = Style &
  (
    | ({ href: string; decorative?: false } & LinkProps)
    | ({ href?: undefined; decorative?: false } & ButtonHTMLAttributes<HTMLButtonElement>)
    /** Only looks like a button, for use inside a larger link or button */
    | { href?: undefined; decorative: true }
  );

/** The round button with an icon. With `href` it is a link. */
export function IconButton({ icon: Icon, label, variant = "forest", size = "sm", className, iconClassName = "size-[80%]", ...props }: Props) {
  const isStatic = props.decorative || ("disabled" in props && props.disabled);
  const classes = clsx(buttonBase, variants[variant], sizes[size].base, isStatic ? "pointer-events-none" : sizes[size].hover, className);
  const content = (
    <>
      <Icon className={iconClassName} strokeWidth={1.75} aria-hidden="true" />
      {label && <span className="sr-only">{label}</span>}
    </>
  );

  if (props.decorative) return <span className={classes}>{content}</span>;
  const { decorative: _, ...rest } = props;
  if (rest.href !== undefined) {
    return (
      <Link {...rest} className={classes}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" {...rest} className={classes}>
      {content}
    </button>
  );
}
