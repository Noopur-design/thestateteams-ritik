"use client";

import { useAdmin } from "@/components/admin/AdminProvider";
import { Select, TextArea, TextInput } from "@/components/admin/ui";
import { stateOf, states } from "@/lib/admin/money";
import type { Client } from "@/lib/admin/types";
import { gstinProblem } from "./papers";

const ABROAD = "Outside India";

/** Everything about a client. `error` shows under the name. */
export function ClientFields({ value, onChange, error }: { value: Client; onChange: (part: Partial<Client>) => void; error?: string }) {
  const { isLive } = useAdmin();
  const field = (key: keyof Client) => ({ value: String(value[key] ?? ""), onChange: (text: string) => onChange({ [key]: text }) });
  const names = states.map(([, name]) => name);
  const known = !value.state || value.state === ABROAD || names.includes(value.state) ? [] : [value.state];
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextInput label="Name of the person" autoComplete="off" error={error} {...field("name")} />
      <TextInput label="Company" autoComplete="off" hint="Leave it empty for a private person." {...field("company")} />
      <TextInput label="Phone or WhatsApp" type="tel" autoComplete="off" hint="With the country code, e.g. +91" {...field("phone")} />
      <TextInput label="Email" type="email" autoComplete="off" {...field("email")} />
      <TextInput label="Address" autoComplete="off" className="sm:col-span-2" {...field("address")} />
      <TextInput label="City" autoComplete="off" {...field("city")} />
      <div className="grid grid-cols-2 gap-4">
        <TextInput label="PIN code" inputMode="numeric" autoComplete="off" {...field("pincode")} />
        <Select
          label="State"
          value={value.state}
          onChange={(state) => onChange({ state })}
          options={[{ value: "", label: "Not known" }, ...[...known, ...names, ABROAD].map((name) => ({ value: name, label: name }))]}
        />
      </div>
      <TextInput
        label="GSTIN"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        className="sm:col-span-2"
        hint="Only for clients who are registered for GST. It then appears on their invoices."
        error={gstinProblem(value)}
        value={value.gstin}
        onChange={(text) => {
          const gstin = text.toUpperCase().replace(/\s/g, "");
          // The first two digits of a complete GSTIN say which state it is from
          onChange({ gstin, ...(!value.state && gstin.length === 15 && { state: stateOf({ gstin, state: "" }) }) });
        }}
      />
      <TextArea label="Notes" className="sm:col-span-2" hint={isLive ? "Only your team sees these." : "Only you see these."} {...field("notes")} />
    </div>
  );
}
