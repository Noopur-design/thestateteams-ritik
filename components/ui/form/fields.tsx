"use client";

import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { useFieldError } from "./Form";

type FieldProps = { label: string; name: string; required?: boolean };

const box =
  "text-lg w-full rounded-md bg-white px-6 text-ink-500 placeholder:text-ink-300 outline-none ring-inset transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-ink-300 aria-invalid:ring-2 aria-invalid:ring-accent-deep";

/** What a control needs to look wrong and to have its error read out */
function useField(name: string) {
  const errorId = useId();
  const error = useFieldError(name);
  return { error, errorId, aria: error ? { "aria-invalid": true, "aria-describedby": errorId } : {} };
}

/** The label above and the error below a control */
function Field({ label, required, error, errorId, children }: Omit<FieldProps, "name"> & { error?: string; errorId: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-md-medium text-ink-500">
        {label} {required && <span className="text-ink-300">*</span>}
      </span>
      {children}
      {error && (
        <span
          id={errorId}
          className="text-sm flex items-center gap-1.5 text-accent-deep transition-[opacity,translate] duration-300 ease-out starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none"
        >
          {error}
        </span>
      )}
    </label>
  );
}

/** A one-line text field. `type="email"` also checks the address. */
export function TextField({ label, name, required, type = "text", ...props }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const { aria, ...error } = useField(name);
  return (
    <Field label={label} required={required} {...error}>
      <input type={type} name={name} required={required} className={clsx(box, "min-h-16")} {...aria} {...props} />
    </Field>
  );
}

/** A text field with room for several lines */
export function TextArea({ label, name, required, rows = 6, ...props }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const { aria, ...error } = useField(name);
  return (
    <Field label={label} required={required} {...error}>
      <textarea name={name} required={required} rows={rows} className={clsx(box, "py-4")} {...aria} {...props} />
    </Field>
  );
}

/** A list to choose one option from. Starts with nothing chosen, unless there is a `defaultValue`. */
export function SelectField({
  label,
  name,
  required,
  options,
  defaultValue = "",
  onChange,
}: FieldProps & { options: string[]; defaultValue?: string; onChange?: (option: string) => void }) {
  const { aria, ...error } = useField(name);
  return (
    <Field label={label} required={required} {...error}>
      <span className="relative block">
        <select
          name={name}
          required={required}
          defaultValue={defaultValue}
          onChange={(event) => onChange?.(event.target.value)}
          aria-label={label}
          className={clsx(box, "min-h-16 appearance-none pr-14")}
          {...aria}
        >
          <option value="" disabled>
            --
          </option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-5 size-5 -translate-y-1/2 text-ink-300" strokeWidth={1.75} aria-hidden="true" />
      </span>
    </Field>
  );
}
