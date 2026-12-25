import clsx from "clsx";
import type { ButtonHTMLAttributes, Ref } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { label: string; ref?: Ref<HTMLButtonElement> };

/** The round button with three lines */
export function MenuToggle({ label, className, ...props }: Props) {
  return (
    <button type="button" className={clsx("c-header_button", className)} {...props}>
      <span className="sr-only">{label}</span>
      <span className="c-header_button_icon">
        {[0, 1, 2].map((line) => (
          <span key={line} className="c-header_button_icon_line">
            <span className="c-header_button_icon_line_inner" />
            <span className="c-header_button_icon_line_inner" />
          </span>
        ))}
      </span>
      <span className="c-header_button_bg" />
    </button>
  );
}
