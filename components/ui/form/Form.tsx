"use client";

import { Check, CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { createContext, use, useEffect, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { Button } from "@/components/ui/Button";
import { Link } from "@/components/ui/Link";
import { FASTEST } from "@/lib/contact";
import { wait } from "@/lib/maths";

export type FormValues = Record<string, string>;
type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type Result = { ok: true } | { ok: false; error: string; fields: FormValues };

type FormProps = {
  /** Fields from ./fields */
  children: ReactNode;
  successMessage: string;
  submitLabel?: string;
  /** Makes a link to a chat with the answers already typed, which the form then opens */
  toChat?: (values: FormValues) => string;
  /** The server keeps the answers. Without this, it only gets them when there is no chat. */
  isStored?: boolean;
};

const GENERAL_ERROR = "Something went wrong. Please try again.";
const SENT_LABEL_TIME = 2500;

const ErrorsContext = createContext<FormValues>({});

/** The error of one field, if it has any */
export const useFieldError = (name: string): string | undefined => use(ErrorsContext)[name];

/** A form that checks its fields, sends them to the server or opens a chat with them, and shows how that went */
export function Form({ children, successMessage, submitLabel = "Send Message", toChat, isStored }: FormProps) {
  const [errors, setErrors] = useState<FormValues>({});
  const [formError, setFormError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");
  const [isSentLabelShown, setSentLabelShown] = useState(false);
  /** The chat that was opened, for visitors whose browser did not show it */
  const [chatLink, setChatLink] = useState("");
  /** Stays the same when somebody tries again, so the server can recognise a repeat */
  const submissionId = useRef<string>(undefined);
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = performance.now();
  }, []);

  useEffect(() => {
    if (!isSentLabelShown) return;
    const timer = window.setTimeout(() => setSentLabelShown(false), SENT_LABEL_TIME);
    return () => window.clearTimeout(timer);
  }, [isSentLabelShown]);

  const showErrors = (form: HTMLFormElement, next: FormValues) => {
    setErrors(next);
    getControls(form)
      .find((control) => control.name in next)
      ?.focus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const invalid = validate(form);
    setFormError("");
    setSentLabelShown(false);
    setStatus("idle");
    showErrors(form, invalid);
    if (Object.keys(invalid).length) return;

    const values = readValues(form);
    const sending = !toChat || isStored ? send(values, submissionId, shownAt.current) : undefined;
    if (toChat) {
      // Right away, whatever the server says: browsers only allow a new tab as a direct result of the click. The answers stay in the form.
      const link = toChat(values);
      setChatLink(link);
      setStatus("success");
      openInNewTab(link);
      return;
    }

    setStatus("sending");
    const result = await sending!;
    if (result.ok) {
      submissionId.current = undefined;
      form.reset();
      setStatus("success");
      setSentLabelShown(true);
      return;
    }
    setStatus("idle");
    if (Object.keys(result.fields).some((field) => form.elements.namedItem(field))) showErrors(form, result.fields);
    else setFormError(result.error);
  };

  const handleChange = (event: FormEvent<HTMLFormElement>) => {
    const { name: changed } = event.target as Control;
    setErrors(({ [changed]: _, ...rest }) => rest);
    setSentLabelShown(false);
    setStatus((current) => (current === "success" ? "idle" : current));
  };

  return (
    <form className="flex flex-col gap-fluid-sm" noValidate aria-busy={status === "sending" || undefined} onSubmit={handleSubmit} onChange={handleChange}>
      <ErrorsContext value={errors}>{children}</ErrorsContext>
      {/* Only programs find this field, see lib/server/site/contact.ts */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
      <p className="text-md text-ink-300 [&_a]:text-ink-300 [&_a]:underline">
        By sending this you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.
      </p>
      <Message role="alert" isShown={!!formError}>
        {formError}
      </Message>
      <div>
        <SubmitButton label={submitLabel} state={status === "sending" ? "sending" : isSentLabelShown ? "sent" : "idle"} />
      </div>
      <Message role="status" isShown={status === "success"}>
        {successMessage}
        {chatLink && (
          <>
            {" "}
            <Link href={chatLink} className="underline">
              Open it again
            </Link>
          </>
        )}
      </Message>
    </form>
  );
}

function SubmitButton({ label, state }: { label: string; state: "idle" | "sending" | "sent" }) {
  return (
    <Button type="submit" disabled={state === "sending"} className="disabled:pointer-events-none">
      <span className={state === "idle" ? undefined : "invisible"}>{label}</span>
      {state !== "idle" && (
        <span className="absolute inset-0 flex items-center justify-center gap-2">
          {state === "sending" ? (
            <>
              <LoaderCircle className="size-5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
              <span className="sr-only">Sending</span>
            </>
          ) : (
            <>
              <Check className="size-5" strokeWidth={1.75} aria-hidden="true" />
              Sent
            </>
          )}
        </span>
      )}
    </Button>
  );
}

/** A coloured box with the outcome. An alert is an error, a status is good news. */
function Message({ role, isShown, children }: { role: "alert" | "status"; isShown: boolean; children: ReactNode }) {
  const isError = role === "alert";
  const Icon = isError ? CircleAlert : CircleCheck;
  return (
    <div
      role={role}
      hidden={!isShown}
      className={`text-md flex items-start gap-3 rounded-md px-5 py-4 transition-[opacity,translate] duration-300 ease-out starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none ${
        isError
          ? "bg-[color-mix(in_srgb,var(--color-accent),white_88%)] text-accent-deep"
          : "bg-[color-mix(in_srgb,var(--color-accent),white_88%)] text-ink-500"
      }`}
    >
      <Icon className={`mt-0.5 size-5 shrink-0 ${isError ? "text-accent-deep" : "text-accent-deep"}`} strokeWidth={1.75} aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}

/** Some browsers inside apps do not open tabs. There the link replaces the page. */
function openInNewTab(link: string) {
  const tab = window.open(link, "_blank");
  if (tab) tab.opener = null;
  else window.location.assign(link);
}

const getControls = (form: HTMLFormElement) =>
  Array.from(form.elements).filter(
    (element): element is Control => element instanceof HTMLInputElement || element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement,
  );

function getErrorMessage(control: Control) {
  if (control.validity.valueMissing) return "This field is required.";
  if (control.validity.typeMismatch && control.type === "email") return "Enter a valid email address.";
  return control.validationMessage;
}

/** The errors of all fields that are not filled in correctly, by field name */
const validate = (form: HTMLFormElement): FormValues =>
  Object.fromEntries(
    getControls(form)
      .filter((control) => control.name && control.willValidate && !control.validity.valid)
      .map((control) => [control.name, getErrorMessage(control)]),
  );

/** The filled in fields, without spaces around them */
const readValues = (form: HTMLFormElement): FormValues =>
  Object.fromEntries([...new FormData(form)].flatMap(([key, value]) => (typeof value === "string" && value.trim() ? [[key, value.trim()]] : [])));

/** `keepalive` lets the browser finish this when the chat takes the place of the page */
async function send(answers: FormValues, submissionId: RefObject<string | undefined>, shownAt: number): Promise<Result> {
  try {
    submissionId.current ??= crypto.randomUUID();
    // Somebody whose browser fills in everything can be faster than we take for human
    if (performance.now() - shownAt < FASTEST) await wait(FASTEST - (performance.now() - shownAt));
    const response = await fetch("/api/v1/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...answers, submissionId: submissionId.current, page: location.pathname, elapsed: performance.now() - shownAt }),
      keepalive: true,
    });
    if (response.ok) return { ok: true };
    const answer = await response.json().catch(() => null);
    return { ok: false, error: answer?.error?.message ?? GENERAL_ERROR, fields: answer?.error?.fields ?? {} };
  } catch {
    return { ok: false, error: GENERAL_ERROR, fields: {} };
  }
}
