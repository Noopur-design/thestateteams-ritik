"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { LogoMark } from "@/components/icons/LogoMark";
import { inWords, lineTotal, money, stateCode, stateOf, toPaise, totalsOf } from "@/lib/admin/money";
import type { Business, Client, Paper } from "@/lib/admin/types";
import { kinds, shortDate } from "./papers";

/** A4 at 96 dots per inch */
const WIDTH = 794;

/** Makes the sheet as large as its surroundings allow. Proportions and line breaks stay those of the paper. */
export function FitSheet({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number>();
  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => setZoom(Math.min(1, contentRect.width / WIDTH)));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={box} className="min-w-0 overflow-hidden print:overflow-visible">
      <div className="mx-auto w-[794px] print:w-auto print:[zoom:1]!" style={{ zoom, visibility: zoom ? undefined : "hidden" }}>
        {children}
      </div>
    </div>
  );
}

/** A quotation or invoice as the client gets it. Details that are missing are left out. */
export function PaperSheet({ paper }: { paper: Paper }) {
  const { business: current, papers } = useAdmin().office;
  const business = paper.business ?? current;
  const { kind, number, client, date, until, items, discount, status, notes, terms } = paper;
  const { subtotal, discount: off, taxable, taxes, roundOff, total, paid, due } = totalsOf(paper, business);
  const isInvoice = kind === "invoice";
  const quote = papers.find(({ id }) => id === paper.quoteId);
  const place = taxes.length > 0 && stateOf(client);
  const cell = "border-b border-ink-500/20 py-2.5 align-top";

  return (
    <article className="flex min-h-[1123px] flex-col bg-white p-[53px] text-[13px] leading-[1.45] font-normal text-ink-500 print:block print:min-h-0 print:p-0">
      <header className="flex items-start justify-between gap-8">
        <div className="flex items-center gap-3">
          <LogoMark className="h-9 w-auto shrink-0" />
          <span className="text-[22px] leading-tight font-bold tracking-[-0.03em]">{business.legalName}</span>
        </div>
        <div className="text-right">
          <h1 className="text-[24px] leading-tight font-bold tracking-[-0.03em]">{isInvoice ? (business.gstin ? "Tax Invoice" : "Invoice") : "Quotation"}</h1>
          <p className="font-medium wrap-anywhere">{number}</p>
          {status === "cancelled" && <p className="mt-1 inline-block border-2 border-current px-2 py-0.5 text-[15px] font-bold">Cancelled</p>}
        </div>
      </header>

      <div className="mt-8 grid grid-cols-[1fr_1fr_auto] gap-6 border-y border-ink-500/20 py-5">
        <Party title="From" lines={businessLines(business)} name={business.legalName} />
        <Party title={isInvoice ? "Billed to" : "For"} lines={clientLines(client)} name={client.company || client.name} />
        <dl className="grid content-start gap-2">
          <Fact label="Date">{shortDate(date)}</Fact>
          <Fact label={kinds[kind].until}>{shortDate(until)}</Fact>
          {place && (
            <Fact label="Place of supply">
              {place}
              {stateCode(place) && ` (${stateCode(place)})`}
            </Fact>
          )}
          {isInvoice && taxes.length > 0 && <Fact label="Reverse charge">No</Fact>}
          {quote && <Fact label="Quotation">{quote.number}</Fact>}
        </dl>
      </div>

      <table className="mt-6 w-full border-collapse">
        <thead>
          <tr className="border-b-2 border-ink-500 text-left [&_th]:pb-2 [&_th]:font-semibold">
            <th scope="col" className="w-7">
              <span className="sr-only">Line</span>
            </th>
            <th scope="col">Description</th>
            {business.sac && (
              <th scope="col" className="w-20">
                SAC
              </th>
            )}
            <th scope="col" className="w-20 text-right">
              Quantity
            </th>
            <th scope="col" className="w-24 text-right">
              Rate
            </th>
            <th scope="col" className="w-28 text-right">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={item.id} className="break-inside-avoid">
              <td className={`${cell} text-ink-300 tabular-nums`}>{i + 1}</td>
              <td className={`${cell} pr-4 wrap-anywhere`}>
                <span className="font-semibold">{item.description}</span>
                {item.detail && <span className="block whitespace-pre-line text-ink-300">{item.detail}</span>}
              </td>
              {business.sac && <td className={cell}>{business.sac}</td>}
              <td className={`${cell} text-right tabular-nums`}>{item.quantity.toLocaleString("en-IN", { maximumFractionDigits: 3 })}</td>
              <td className={`${cell} text-right tabular-nums`}>{money(toPaise(item.rate), true)}</td>
              <td className={`${cell} text-right tabular-nums`}>{money(lineTotal(item), true)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-5 grid break-inside-avoid grid-cols-[1fr_270px] items-start gap-8">
        <div className="grid gap-4">
          <p>
            <span className="block text-ink-300">Amount in words</span>
            <span className="font-medium">{inWords(total)}</span>
          </p>
          {isInvoice && status !== "cancelled" && <HowToPay business={business} />}
        </div>
        <dl className="grid gap-1.5">
          <Sum label="Subtotal">{money(subtotal, true)}</Sum>
          {off > 0 && <Sum label={discount.type === "percent" ? `Discount ${discount.value}%` : "Discount"}>{money(-off, true)}</Sum>}
          {off > 0 && taxes.length > 0 && <Sum label="Taxable amount">{money(taxable, true)}</Sum>}
          {taxes.map(({ name, rate, amount }) => (
            <Sum key={name} label={`${name} ${rate}%`}>
              {money(amount, true)}
            </Sum>
          ))}
          {roundOff !== 0 && <Sum label="Round off">{money(roundOff, true)}</Sum>}
          <div className="mt-1 flex items-baseline justify-between gap-4 border-t-2 border-ink-500 pt-2 text-[17px] font-bold">
            <dt>Total</dt>
            <dd className="tabular-nums">{money(total, true)}</dd>
          </div>
          {isInvoice && paid > 0 && (
            <>
              <Sum label="Paid">{money(paid, true)}</Sum>
              <div className="flex justify-between gap-4 font-semibold">
                <dt>Still open</dt>
                <dd className="tabular-nums">{money(due, true)}</dd>
              </div>
            </>
          )}
        </dl>
      </div>

      <div className="mt-8 grid break-inside-avoid grid-cols-[1fr_220px] items-end gap-8">
        <div className="grid gap-3 self-start">
          <Text title="Notes">{notes}</Text>
          <Text title="Terms">{terms}</Text>
        </div>
        <div className="text-center">
          <p>For {business.legalName}</p>
          <div className="mt-14 border-t border-ink-500/50 pt-1.5">
            {business.signatory && <p className="font-medium">{business.signatory}</p>}
            <p className="text-ink-300">Authorised signature</p>
          </div>
        </div>
      </div>
    </article>
  );
}

const area = ({ address, city, pincode, state }: Pick<Client, "address" | "city" | "pincode" | "state">) => [
  address,
  [city, pincode].filter(Boolean).join(" "),
  state,
];
const businessLines = (business: Business) => [
  ...area(business),
  business.phone,
  business.email,
  business.gstin && `GSTIN ${business.gstin}`,
  business.pan && `PAN ${business.pan}`,
];
const clientLines = (client: Client) => [client.company && client.name, ...area(client), client.phone, client.email, client.gstin && `GSTIN ${client.gstin}`];

const Party = ({ title, name, lines }: { title: string; name: string; lines: string[] }) => (
  <div className="min-w-0 wrap-anywhere">
    <h2 className="text-ink-300">{title}</h2>
    <p className="font-semibold">{name}</p>
    {lines.filter(Boolean).map((line, i) => (
      <p key={i}>{line}</p>
    ))}
  </div>
);

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt className="text-ink-300">{label}</dt>
    <dd className="max-w-40 font-semibold wrap-anywhere">{children}</dd>
  </div>
);

const Sum = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex justify-between gap-4">
    <dt className="text-ink-300">{label}</dt>
    <dd className="tabular-nums">{children}</dd>
  </div>
);

const Text = ({ title, children }: { title: string; children: string }) =>
  children.trim() && (
    <div>
      <h2 className="text-ink-300">{title}</h2>
      <p className="whitespace-pre-line wrap-anywhere">{children.trim()}</p>
    </div>
  );

/** Bank account and UPI ID, as far as they are filled in */
function HowToPay({ business: { accountName, accountNumber, bankName, ifsc, upiId } }: { business: Business }) {
  const rows = [
    ["Account name", accountNumber && accountName],
    ["Account number", accountNumber],
    ["IFSC", accountNumber && ifsc],
    ["Bank", accountNumber && bankName],
    ["UPI ID", upiId],
  ].filter(([, value]) => value);
  if (!rows.length) return null;
  return (
    <div>
      <h2 className="text-ink-300">How to pay</h2>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt>{label}</dt>
            <dd className="font-medium wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
