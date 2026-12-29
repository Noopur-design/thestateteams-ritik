"use client";

import clsx from "clsx";
import { ArrowDown, ArrowUp, Search, X, type LucideIcon } from "lucide-react";
import NextLink from "next/link";
import {
  useEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type ComponentProps,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";

/* The building blocks of the admin panel. Sizes are fixed, unlike on the public pages, so that a lot of data fits on a screen. */

/** The frame of a screen: title, one line of explanation and its buttons */
export const Page = ({ title, text, actions, children }: { title: string; text?: string; actions?: ReactNode; children: ReactNode }) => (
  <div className="mx-auto w-full max-w-[1200px] px-4 pt-6 pb-24 sm:px-6 md:px-8 md:pt-8">
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.03em]">{title}</h1>
        {text && <p className="mt-1.5 max-w-[68ch] text-[0.9375rem] leading-normal text-pretty text-ink-300">{text}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
    <div className="grid gap-5">{children}</div>
  </div>
);

/** A white box with a title */
export const Panel = ({
  title,
  text,
  actions,
  className,
  children,
}: {
  title?: string;
  text?: string;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}) => (
  <section className={clsx("min-w-0 rounded-[20px] bg-white p-4 sm:p-6", className)}>
    {(title || actions) && (
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          {title && <h2 className="text-[1.125rem] leading-tight font-semibold tracking-[-0.02em]">{title}</h2>}
          {text && <p className="mt-1 max-w-[68ch] text-[0.875rem] leading-normal text-pretty text-ink-300">{text}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </header>
    )}
    {children}
  </section>
);

const tones = {
  main: "bg-ink-500 text-white hover:bg-[#17474a]",
  accent: "bg-accent text-ink-500 hover:bg-[#3fd05e]",
  plain: "bg-neutral-300 text-ink-500 hover:bg-neutral-500",
  outline: "bg-white text-ink-500 ring-1 ring-ink-500/15 ring-inset hover:bg-neutral-300",
  danger: "bg-[#b42318] text-white hover:bg-[#941b12]",
  warn: "bg-[#fdecea] text-[#b42318] hover:bg-[#fbd9d5]",
};
type Look = { tone?: keyof typeof tones; size?: "sm" | "md"; icon?: LucideIcon };
const look = ({ tone = "plain", size = "md" }: Look, className?: string) =>
  clsx(
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full leading-none font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-45",
    size === "sm" ? "min-h-9 px-3.5 text-[0.875rem]" : "min-h-11 px-5 text-[0.9375rem]",
    tones[tone],
    className,
  );

export const Btn = ({ tone, size, icon: Icon, className, children, ...props }: Look & ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" className={look({ tone, size }, className)} {...props}>
    {Icon && <Icon className="size-4 shrink-0" strokeWidth={2} aria-hidden="true" />}
    {children}
  </button>
);
/** The same look for a link. Addresses inside the panel open without loading the page again. */
export const BtnLink = ({ tone, size, icon: Icon, className, children, ...props }: Look & ComponentProps<typeof NextLink>) => (
  <NextLink className={look({ tone, size }, className as string)} {...props}>
    {Icon && <Icon className="size-4 shrink-0" strokeWidth={2} aria-hidden="true" />}
    {children}
  </NextLink>
);
/** A round button with only an icon. The label is read out and shows on hover. */
export const IconBtn = ({
  icon: Icon,
  label,
  tone = "plain",
  className,
  ...props
}: Look & { icon: LucideIcon; label: string } & ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    className={clsx(
      "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 disabled:pointer-events-none disabled:opacity-35",
      tones[tone],
      className,
    )}
    {...props}
  >
    <Icon className="size-4.5" strokeWidth={2} aria-hidden="true" />
  </button>
);

const box =
  "w-full rounded-[12px] bg-neutral-300 px-3.5 text-[1rem] text-ink-500 outline-none ring-1 ring-transparent ring-inset transition-shadow placeholder:text-ink-300/70 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-ink-500 aria-invalid:ring-2 aria-invalid:ring-[#b42318] disabled:opacity-60";

type FieldProps = { label: string; hint?: ReactNode; error?: string; className?: string };
/** A label above any control, with a hint or an error below. Give the control the id and the description it hands over. */
export function Field({
  label,
  hint,
  error,
  className,
  children,
}: FieldProps & { children: (props: { id: string; "aria-describedby"?: string; "aria-invalid"?: true }) => ReactNode }) {
  const id = useId();
  const note = error || hint;
  return (
    <div className={clsx("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-[0.875rem] leading-tight font-medium">
        {label}
      </label>
      {children({ id, ...(note && { "aria-describedby": `${id}-note` }), ...(error && { "aria-invalid": true as const }) })}
      {note && (
        <p id={`${id}-note`} className={clsx("text-[0.8125rem] leading-snug text-pretty", error ? "text-[#b42318]" : "text-ink-300")}>
          {note}
        </p>
      )}
    </div>
  );
}

type InputProps = FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & { value: string; onChange: (value: string) => void };
/** Text from a PDF or a presentation can bring characters along that nobody sees and that cannot be saved. Some of them stand for a new line. */
const clean = (text: string, line: string) => text.replace(/[\u000B\u000C\u2028\u2029]/g, line).replace(/[\u0000-\u0008\u000E-\u001F\u007F]/g, "");
export const TextInput = ({ label, hint, error, className, value, onChange, ...props }: InputProps) => (
  <Field {...{ label, hint, error, className }}>
    {(field) => (
      <input type="text" {...field} {...props} value={value} onChange={(event) => onChange(clean(event.target.value, " "))} className={clsx(box, "min-h-11")} />
    )}
  </Field>
);
/** For amounts and counts. An empty field is 0. */
export const NumberInput = ({
  label,
  hint,
  error,
  className,
  value,
  onChange,
  ...props
}: FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & { value: number; onChange: (value: number) => void }) => (
  <Field {...{ label, hint, error, className }}>
    {(field) => (
      <input
        type="number"
        inputMode="decimal"
        min={0}
        {...field}
        {...props}
        value={value === 0 ? "" : value}
        placeholder="0"
        onChange={(event) => onChange(Math.max(0, Number(event.target.value) || 0))}
        className={clsx(box, "min-h-11 tabular-nums")}
      />
    )}
  </Field>
);
export const TextArea = ({
  label,
  hint,
  error,
  className,
  value,
  onChange,
  rows = 3,
  ...props
}: FieldProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange" | "value"> & { value: string; onChange: (value: string) => void }) => (
  <Field {...{ label, hint, error, className }}>
    {(field) => (
      <textarea
        {...field}
        {...props}
        rows={rows}
        value={value}
        onChange={(event) => onChange(clean(event.target.value, "\n"))}
        className={clsx(box, "py-2.5 leading-normal")}
      />
    )}
  </Field>
);
export const Select = <T extends string>({
  label,
  hint,
  error,
  className,
  value,
  onChange,
  options,
}: FieldProps & { value: T; onChange: (value: T) => void; options: { value: T; label: string }[] }) => (
  <Field {...{ label, hint, error, className }}>
    {(field) => (
      <select {...field} value={value} onChange={(event) => onChange(event.target.value as T)} className={clsx(box, "min-h-11 appearance-auto")}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    )}
  </Field>
);

/** An on/off switch with its label on the left */
export function Toggle({
  label,
  hint,
  checked,
  onChange,
  isDangerous,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  isDangerous?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-5">
      <div className="min-w-0">
        <label htmlFor={id} className="cursor-pointer text-[0.9375rem] leading-tight font-medium">
          {label}
        </label>
        {hint && <p className="mt-0.5 text-[0.8125rem] leading-snug text-pretty text-ink-300">{hint}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={clsx(
          "relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors duration-150 before:absolute before:-inset-2 before:content-['']",
          checked ? (isDangerous ? "bg-[#b42318]" : "bg-accent-deep") : "bg-ink-500/20",
        )}
      >
        <span className={clsx("absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow transition-transform duration-150", checked && "translate-x-5")} />
      </button>
    </div>
  );
}

const tagTones = {
  plain: "bg-neutral-300 text-ink-300",
  good: "bg-accent-soft text-accent-deep",
  warn: "bg-[#fff1d6] text-[#7a4b00]",
  bad: "bg-[#fdecea] text-[#b42318]",
  dark: "bg-ink-500 text-white",
};
export const Tag = ({ tone = "plain", children }: { tone?: keyof typeof tagTones; children: ReactNode }) => (
  <span className={clsx("inline-flex items-center rounded-full px-2.5 py-1 text-[0.75rem] leading-none font-semibold whitespace-nowrap", tagTones[tone])}>
    {children}
  </span>
);

/** Stands in for a list with nothing in it */
export const Empty = ({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text?: string; action?: ReactNode }) => (
  <div className="flex flex-col items-center gap-3 rounded-[16px] bg-neutral-300 px-6 py-12 text-center">
    <Icon className="size-8 text-ink-300" strokeWidth={1.5} aria-hidden="true" />
    <p className="text-[1.0625rem] font-semibold">{title}</p>
    {text && <p className="max-w-[44ch] text-[0.9375rem] leading-normal text-pretty text-ink-300">{text}</p>}
    {action}
  </div>
);

export const SearchInput = ({ value, onChange, label = "Search" }: { value: string; onChange: (value: string) => void; label?: string }) => (
  <div className="relative min-w-0 grow">
    <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-ink-300" strokeWidth={2} aria-hidden="true" />
    <input
      type="search"
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={clsx(box, "min-h-11 pl-10")}
    />
  </div>
);

/** Buttons of which one is chosen, for filters and views */
export const Tabs = <T extends string>({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
}) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
    {items.map((item) => (
      <button
        key={item.value}
        type="button"
        aria-pressed={item.value === value}
        onClick={() => onChange(item.value)}
        className="min-h-10 cursor-pointer rounded-full bg-neutral-300 px-4 text-[0.875rem] leading-none font-medium transition-colors duration-150 aria-pressed:bg-ink-500 aria-pressed:text-white"
      >
        {item.label}
        {item.count !== undefined && <span className="ml-1.5 opacity-60">{item.count}</span>}
      </button>
    ))}
  </div>
);

/** Moves an entry of a list up or down */
export const MoveButtons = ({ index, count, onMove, name }: { index: number; count: number; onMove: (to: number) => void; name: string }) => (
  <>
    <IconBtn icon={ArrowUp} label={`Move ${name} up`} disabled={index === 0} onClick={() => onMove(index - 1)} />
    <IconBtn icon={ArrowDown} label={`Move ${name} down`} disabled={index === count - 1} onClick={() => onMove(index + 1)} />
  </>
);
/** A copy of the list with one entry in another place */
export const moved = <T,>(list: T[], from: number, to: number) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

/** A window over the panel. Closes with the X, Escape or a click outside. */
export function Sheet({
  title,
  isOpen,
  onClose,
  footer,
  size = "md",
  children,
}: {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (isOpen && element && !element.open) element.showModal();
    if (!isOpen && element?.open) element.close();
  }, [isOpen]);
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // Browsers close a window by themselves when Escape is pressed again and again
      onClose={() => isOpen && onClose()}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={clsx(
        "m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.5rem)] overflow-hidden rounded-[24px] bg-white p-0 text-ink-500 backdrop:bg-ink-500/70",
        { sm: "max-w-md", md: "max-w-2xl", lg: "max-w-5xl" }[size],
      )}
    >
      {isOpen && (
        <div className="flex max-h-[calc(100dvh-1.5rem)] flex-col">
          <header className="flex items-center justify-between gap-4 px-5 pt-5 pb-3 sm:px-6">
            <h2 className="min-w-0 text-[1.25rem] leading-tight font-bold tracking-[-0.02em] [overflow-wrap:anywhere]">{title}</h2>
            <IconBtn icon={X} label="Close" onClick={onClose} />
          </header>
          <div className="min-h-0 grow overflow-y-auto px-5 pb-5 sm:px-6">{children}</div>
          {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-ink-500/10 px-5 py-4 sm:px-6">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}

/** A number with what it stands for */
export const Stat = ({ label, value, hint, href }: { label: string; value: ReactNode; hint?: string; href?: string }) => {
  const content = (
    <>
      <span className="text-[0.875rem] leading-tight text-ink-300">{label}</span>
      <span className="text-[1.75rem] leading-none font-bold tracking-[-0.03em] tabular-nums">{value}</span>
      {hint && <span className="text-[0.8125rem] leading-snug text-ink-300">{hint}</span>}
    </>
  );
  const className = "flex min-w-0 flex-col gap-2 rounded-[20px] bg-white p-5";
  return href ? (
    <NextLink href={href} className={clsx(className, "transition-shadow hover:shadow-[0_6px_24px_rgba(6,25,26,0.1)]")}>
      {content}
    </NextLink>
  ) : (
    <div className={className}>{content}</div>
  );
};

/** "27 Dec 2026", from a date or a time. A plain date is meant in the time zone of the device. */
export const day = (date: string | undefined) =>
  date ? new Date(date.length === 10 ? `${date}T00:00` : date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
/** "27 Dec, 14:05" */
export const moment = (time: string) =>
  new Date(time).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });
/** Today as "2026-12-27", in the time zone of the device */
export const today = (plusDays = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + plusDays);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
export const newId = () => crypto.randomUUID();
