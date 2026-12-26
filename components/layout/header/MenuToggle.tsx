import clsx from "clsx";
import type { ButtonHTMLAttributes, Ref } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { label: string; ref?: Ref<HTMLButtonElement> };

/** The round button with two lines, which cross when the menu is open */
export function MenuToggle({ label, className, ...props }: Props) {
  return (
    <button type="button" className={clsx("c-header_button", className)} {...props}>
      <span className="sr-only">{label}</span>
      <span className="c-header_button_icon" aria-hidden="true">
        <span className="c-header_button_line" />
        <span className="c-header_button_line" />
      </span>
      <span className="c-header_button_bg" />
    </button>
  );
}
