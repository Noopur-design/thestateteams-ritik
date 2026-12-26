import clsx from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "./Link";

/** Shared by the pill and round buttons: the background is a pseudo-element, so it can grow without moving the text */
export const buttonBase =
  "relative isolate inline-flex items-center justify-center rounded-full no-underline cursor-pointer before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-full before:content-[''] before:origin-center before:transform-gpu motion-safe:before:transition-[transform,scale] motion-safe:before:ease-bounce motion-reduce:before:transition-none after:pointer-events-none after:absolute after:inset-0 after:-z-1 after:rounded-full after:content-[''] after:origin-center after:transform-gpu motion-safe:after:transition-[transform,scale,opacity] motion-safe:after:ease-[var(--ease-bounce)] motion-reduce:after:transition-none";

const variants = {
  forest:
    "text-white before:bg-[var(--button-bg,var(--color-forest-500))] after:bg-[color-mix(in_srgb,var(--button-bg,var(--color-forest-500)),black_15%)]",
  slate: "text-forest-500 before:bg-slate after:bg-[color-mix(in_srgb,var(--color-slate),black_15%)]",
  white: "text-black before:bg-white after:bg-[color-mix(in_srgb,var(--color-white),black_10%)]",
  grey: "text-forest-500 before:bg-grey-200 after:bg-neutral-500",
};

const sizes = {
  sm: "px-4 min-h-[var(--button-size-sm)] text-sm",
  md: "px-6 min-h-[var(--button-size-md)] text-lg",
  lg: "px-8 min-h-[var(--button-size-lg)] text-lg",
};

const hover = "md:[@media(hover:hover)]:hover:after:scale-y-105 md:[@media(hover:hover)]:hover:after:opacity-100";
const hoverInline =
  "after:scale-x-95 after:scale-y-90 md:[@media(hover:hover)]:hover:before:scale-105 md:[@media(hover:hover)]:hover:after:scale-x-105";
const hoverWide =
  "w-full after:scale-x-100 after:scale-y-100 md:[@media(hover:hover)]:hover:before:scale-x-101 md:[@media(hover:hover)]:hover:before:scale-y-107 md:[@media(hover:hover)]:hover:after:scale-x-101";

type Style = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  fullWidth?: boolean;
  className?: string;
  children?: ReactNode;
};

type Props = Style & (({ href: string } & LinkProps) | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>));

/** The pill-shaped button. With `href` it is a link. */
export function Button({ variant = "forest", size = "md", fullWidth, className, ...props }: Props) {
  const classes = clsx(
    buttonBase,
    "gap-2 after:opacity-0 before:duration-[var(--transition-duration-fast)] after:duration-[var(--transition-duration-fast)]",
    hover,
    variants[variant],
    sizes[size],
    fullWidth ? hoverWide : hoverInline,
    className,
  );
  return props.href !== undefined ? <Link {...props} className={classes} /> : <button type="button" {...props} className={classes} />;
}
