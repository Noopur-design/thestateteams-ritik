"use client";

import { useState, type ComponentProps } from "react";
import { TextInput } from "@/components/admin/ui";
import type { Check } from "./checks";

type Props = Omit<ComponentProps<typeof TextInput>, "error" | "onFocus" | "onBlur"> & {
  check?: Check;
  /** Corrects what was typed once the field is left, e.g. adds https:// */
  tidy?: (value: string) => string;
};

/** A field that says what is wrong with its value, but only after the typing is done */
export function CheckedInput({ check, tidy, value, onChange, ...props }: Props) {
  const [isTyping, setTyping] = useState(false);
  return (
    <TextInput
      {...props}
      value={value}
      onChange={onChange}
      error={isTyping ? undefined : check?.(value)}
      onFocus={() => setTyping(true)}
      onBlur={() => {
        setTyping(false);
        const next = tidy ? tidy(value) : value.trim();
        if (next !== value) onChange(next);
      }}
    />
  );
}
