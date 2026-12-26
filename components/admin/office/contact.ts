import type { Client, Lead } from "@/lib/admin/types";

/** The email address in a text such as "98765 43210, name@example.com" */
export const emailIn = (contact: string) => contact.match(/[^\s,;<>]+@[^\s,;<>]+\.[^\s,;<>]+/)?.[0] ?? "";

/** The phone number in a text, as it was written, or nothing */
export function phoneIn(contact: string) {
  const text =
    contact
      .replace(emailIn(contact), "")
      .match(/\+?[\d\s().-]{8,}/)?.[0]
      .trim() ?? "";
  return text.replace(/\D/g, "").length >= 8 ? text : "";
}

/** Digits with the country code. Ten digits without one are an Indian number. */
export function fullNumber(contact: string) {
  const phone = phoneIn(contact);
  const digits = phone.replace(/\D/g, "").replace(/^0+(?=\d{10}$)/, "");
  return !phone.startsWith("+") && digits.length === 10 ? `91${digits}` : digits;
}

/** Opens a chat with the message already typed. Without a number, WhatsApp asks who should get it. */
export const chatLink = (contact: string, message: string) => `https://wa.me/${fullNumber(contact)}?text=${encodeURIComponent(message)}`;
export const callLink = (contact: string) => `tel:+${fullNumber(contact)}`;

const same = (a: string, b: string) => !!a.trim() && a.trim().toLowerCase() === b.trim().toLowerCase();
/** The numbers of the examples are only zeros, and belong to nobody */
const isRealNumber = (number: string) => /[1-9]/.test(number.slice(2));

/** The client that an enquiry has become, or already was. A name alone is not enough: two people may share it. */
export const clientOfLead = ({ clientId, contact }: Lead, clients: Client[]) => {
  const [number, email] = [fullNumber(contact), emailIn(contact)];
  return (
    clients.find(({ id }) => id === clientId) ??
    clients.find((client) => same(client.email, email) || (isRealNumber(number) && number === fullNumber(client.phone)))
  );
};

/** Company or name, whichever a list should show first */
export const titleOf = ({ company, name }: Pick<Client, "company" | "name">) => company || name || "No name";
