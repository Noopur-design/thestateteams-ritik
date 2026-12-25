"use client";

import { Check, CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { createContext, use, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Link } from "@/components/ui/Link";

export type FormValues = Record<string, string>;
type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type Result = { ok: true } | { ok: false; error: string; field?: string };

type FormProps = {
  /** Tells the server which form this is */
  name: string;
  /** Fields from ./fields */
  children: ReactNode;
  successMessage: string;
  onSuccess?: (values: FormValues) => void;
};

const GENERAL_ERROR = "Something went wrong. Please try again.";
const SENT_LABEL_TIME = 2500;

const ErrorsContext = createContext<FormValues>({});

/** The error of one field, if it has any */
export const useFieldError = (name: string): string | undefined => use(ErrorsContext)[name];

/** A form that checks its fields, sends them to /api/forms and shows how that went */
export function Form({ name, children, successMessage, onSuccess }: FormProps) {
  const [errors, setErrors] = useState<FormValues>({});
  const [formError, setFormError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");
  const [isSentLabelShown, setSentLabelShown] = useState(false);
  /** Stays the same when somebody tries again, so the server can recognise a repeat */
  const submissionId = useRef<string>(undefined);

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

    setStatus("sending");
    const values = readValues(form);
    submissionId.current ??= crypto.randomUUID();
    const result = await send({ form: name, submissionId: submissionId.current, pagePath: location.pathname, fields: values });

    if (result.ok) {
      submissionId.current = undefined;
      form.reset();
      setStatus("success");
      setSentLabelShown(true);
      onSuccess?.(values);
      return;
    }
    setStatus("idle");
    if (result.field && form.elements.namedItem(result.field)) showErrors(form, { [result.field]: result.error });
    else setFormError(result.error);
  };

  const handleChange = (event: FormEvent<HTMLFormElement>) => {
    const { name: changed } = event.target as Control;
    setErrors(({ [changed]: _, ...rest }) => rest);
    setSentLabelShown(false);
    setStatus((current) => (current === "success" ? "idle" : current));
  };

  return (
    <form className="flex flex-col gap-fluid-md" noValidate aria-busy={status === "sending" || undefined} onSubmit={handleSubmit} onChange={handleChange}>
      <ErrorsContext value={errors}>{children}</ErrorsContext>
      <p className="text-md mb-fluid-md text-forest-300 [&_a]:text-forest-300 [&_a]:underline">
        By clicking “Submit” you agree to our <Link href="/terms">Terms & Conditions</Link> and <Link href="/privacy">Privacy Policy</Link>, and to
        Cloudflare’s{" "}
        <Link href="https://www.cloudflare.com/turnstile-privacy-policy/" target="_blank" rel="noopener noreferrer">
          Turnstile Privacy Policy
        </Link>
        .
      </p>
      <Message role="alert" isShown={!!formError}>
        {formError}
      </Message>
      <div>
        <SubmitButton state={status === "sending" ? "sending" : isSentLabelShown ? "sent" : "idle"} />
      </div>
      <Message role="status" isShown={status === "success"}>
        {successMessage}
      </Message>
    </form>
  );
}

function SubmitButton({ state }: { state: "idle" | "sending" | "sent" }) {
  return (
    <Button type="submit" disabled={state === "sending"} className="disabled:pointer-events-none">
      <span className={state === "idle" ? undefined : "invisible"}>Submit</span>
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
          ? "bg-[color-mix(in_srgb,var(--color-orange),white_88%)] text-maroon"
          : "bg-[color-mix(in_srgb,var(--color-slate),white_88%)] text-forest-500"
      }`}
    >
      <Icon className={`mt-0.5 size-5 shrink-0 ${isError ? "text-orange" : "text-fern"}`} strokeWidth={1.75} aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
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

async function send(body: { form: string; submissionId: string; pagePath: string; fields: FormValues }): Promise<Result> {
  try {
    const response = await fetch("/api/forms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (response.ok) return { ok: true };
    const answer = await response.json().catch(() => null);
    return {
      ok: false,
      error: typeof answer?.error === "string" ? answer.error.slice(0, 200) : GENERAL_ERROR,
      field: typeof answer?.field === "string" ? answer.field : undefined,
    };
  } catch {
    return { ok: false, error: GENERAL_ERROR };
  }
}
