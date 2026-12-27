"use client";

import type { ReactNode } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { NumberInput, Panel, Select, TextArea, TextInput, today } from "@/components/admin/ui";
import type { Kind } from "@/components/admin/office/papers";
import { states } from "@/lib/admin/money";
import { inThisYear, nextNumber } from "@/lib/admin/numbers";
import type { Business } from "@/lib/admin/types";
import { CheckedInput } from "./CheckedInput";
import { asCode, checkAccount, checkEmail, checkGstin, checkIfsc, checkPan, checkPhone, checkPincode, checkSac, checkUpi } from "./checks";

const Fields = ({ children }: { children: ReactNode }) => <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">{children}</div>;

/** Everything that is printed on quotations and invoices */
export function InvoiceSettings() {
  const { office, changeOffice } = useAdmin();
  const { business } = office;
  const edit = (patch: Partial<Business>) => changeOffice("business", (now) => ({ ...now, ...patch }), "Changed the details for invoices");
  /** A number that is set by hand counts for this financial year. The other counter starts again if it was from the last one. */
  const setCounter = (key: "nextInvoice" | "nextQuote") => (value: number) =>
    void changeOffice("business", (now) => ({ ...inThisYear(now), [key]: value }), "Changed the details for invoices");
  // Tax invoices may have 16 characters in their number, and no others than these
  const numberProblem =
    business.gstin && !/^[A-Za-z0-9/-]{1,16}$/.test(nextNumber("invoice", today(), office))
      ? "With a GSTIN: at most 4 letters, digits, slashes or hyphens."
      : undefined;
  /** What every field of this form needs */
  const field = <K extends keyof Business>(key: K) => ({ value: business[key], onChange: (value: Business[K]) => edit({ [key]: value }) });
  const code = <K extends "gstin" | "pan" | "ifsc">(key: K) => ({
    value: business[key],
    onChange: (value: string) => edit({ [key]: asCode(value) }),
    autoCapitalize: "characters",
    autoComplete: "off",
    spellCheck: false,
  });

  return (
    <>
      <Panel title="Your business" text="At the top of every quotation and invoice. New papers use these details at once, nothing has to be published.">
        <Fields>
          <TextInput label="Legal name" hint="As it is registered." {...field("legalName")} />
          <TextInput label="Name for the signature" hint="The person who signs quotations and invoices." {...field("signatory")} />
          <TextArea label="Address" rows={2} className="sm:col-span-2" {...field("address")} />
          <TextInput label="City" {...field("city")} />
          <Select
            label="State"
            options={[{ value: "", label: "Choose a state" }, ...states.map(([, name]) => ({ value: name, label: name }))]}
            {...field("state")}
          />
          <CheckedInput label="Pincode" inputMode="numeric" maxLength={6} check={checkPincode} {...field("pincode")} />
          <CheckedInput label="Phone" type="tel" autoComplete="off" check={checkPhone} {...field("phone")} />
          <CheckedInput label="Email" type="email" autoComplete="off" check={checkEmail} {...field("email")} />
        </Fields>
      </Panel>

      <Panel
        title="Tax"
        text="Without a GSTIN no tax is added, and the paper is called “Invoice” instead of “Tax Invoice”. Your accountant knows the right values."
      >
        <Fields>
          <CheckedInput label="GSTIN" maxLength={18} check={checkGstin(business)} {...code("gstin")} />
          <CheckedInput label="PAN" maxLength={12} check={checkPan} {...code("pan")} />
          <CheckedInput
            label="SAC"
            hint="The code of the service you sell. It starts with 99."
            inputMode="numeric"
            maxLength={6}
            check={checkSac}
            {...field("sac")}
          />
          <NumberInput
            label="GST in percent"
            hint={business.gstin ? "For new papers. Papers that exist keep theirs." : "Only used once there is a GSTIN."}
            max={100}
            error={business.taxRate > 100 ? "This cannot be more than 100." : undefined}
            {...field("taxRate")}
          />
        </Fields>
      </Panel>

      <Panel title="How clients pay you" text="Printed on invoices. Fill in the bank account, the UPI ID or both.">
        <Fields>
          <TextInput label="Name of the account" {...field("accountName")} />
          <TextInput label="Bank" {...field("bankName")} />
          <CheckedInput
            label="Account number"
            inputMode="numeric"
            autoComplete="off"
            check={checkAccount}
            tidy={(value) => value.replace(/\s/g, "")}
            {...field("accountNumber")}
          />
          <CheckedInput label="IFSC" maxLength={14} check={checkIfsc} {...code("ifsc")} />
          <CheckedInput label="UPI ID" hint="For example name@bank." autoCapitalize="none" autoComplete="off" check={checkUpi} {...field("upiId")} />
        </Fields>
      </Panel>

      <Panel title="Numbers and dates" text="Each new paper gets the next number by itself.">
        <Fields>
          <TextInput label="Invoice numbers start with" maxLength={12} error={numberProblem} {...field("invoicePrefix")} />
          <NextNumber label="Next invoice" kind="invoice" value={inThisYear(business).nextInvoice} onChange={setCounter("nextInvoice")} />
          <TextInput label="Quotation numbers start with" maxLength={12} {...field("quotePrefix")} />
          <NextNumber label="Next quotation" kind="quote" value={inThisYear(business).nextQuote} onChange={setCounter("nextQuote")} />
          <NumberInput label="Days to pay an invoice" {...field("dueDays")} />
          <NumberInput label="Days a quotation is valid" {...field("quoteDays")} />
        </Fields>
      </Panel>

      <Panel title="Standard words" text="They are filled in on every new paper, and you can change them there.">
        <div className="grid gap-4">
          <TextArea label="Note on invoices" rows={2} {...field("invoiceNotes")} />
          <TextArea label="Note on quotations" rows={2} {...field("quoteNotes")} />
          <TextArea label="Terms" rows={4} {...field("terms")} />
        </div>
      </Panel>
    </>
  );
}

type NextNumberProps = { label: string; kind: Kind; value: number; onChange: (value: number) => void };

/** Shows the whole number as it will be printed. Numbers that are taken are skipped. */
function NextNumber({ label, kind, value, onChange }: NextNumberProps) {
  const { office } = useAdmin();
  return (
    <NumberInput
      label={label}
      step={1}
      hint={`The next one is ${nextNumber(kind, today(), office)}.`}
      error={value ? undefined : "Start with 1 or a higher number."}
      value={value}
      onChange={(next) => onChange(Math.floor(next))}
    />
  );
}
