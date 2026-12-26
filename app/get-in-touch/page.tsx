import clsx from "clsx";
import { Mail, Phone } from "lucide-react";
import type { CSSProperties } from "react";
import { WhatsAppIcon } from "@/components/icons/social";
import { ChatPicture } from "@/components/sections/contact/ChatPicture";
import { ContactForm } from "@/components/sections/contact/ContactForm";
import { NextSteps } from "@/components/sections/contact/NextSteps";
import { OfficeDetails } from "@/components/ui/OfficeDetails";
import { withCaption } from "@/components/ui/withCaption";
import { Link } from "@/components/ui/Link";
import { phoneLink, whatsappLink } from "@/content/links";
import { hasContactDetails, site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/get-in-touch",
  `Contact ${site.name} on WhatsApp or by Phone`,
  `Message ${site.name} on WhatsApp or call ${site.contact.phone}. Tell us what you record and how many clips you need, and we reply with the plan that fits.`,
);

/** Ways to reach us from content/site.ts. The ones without a value are left out. */
const contacts = [
  { label: "WhatsApp", value: site.contact.whatsapp, href: whatsappLink(), Icon: WhatsAppIcon },
  { label: "Call", value: site.contact.phone, href: phoneLink, Icon: Phone },
  { label: "Email", value: site.contact.email, href: site.contact.email && `mailto:${site.contact.email}`, Icon: Mail },
].filter(({ href }) => href);

export default function GetInTouchPage() {
  return (
    <main>
      <section className="container-sm mb-section pt-safe-header">
        <div className="grid gap-x-fluid-2xl gap-y-fluid-lg md:grid-cols-2">
          <div className="flex flex-col gap-fluid-md">
            <div className="flex flex-col gap-fluid-sm">
              <h1 className="heading-display text-balance">{withCaption("Tell us about your *videos*.")}</h1>
              <p className="heading-xs max-w-[36ch] text-pretty text-ink-300">We reply with the plan that fits what you record.</p>
            </div>
            {hasContactDetails && (
              <ul id="contact-details" className="grid list-none gap-3 p-0">
                {contacts.map(({ label, value, href, Icon }, i) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className={clsx(
                        "flex items-center gap-4 rounded-md p-4 motion-safe:transition-[scale] motion-safe:duration-(--transition-duration-fast) md:[@media(hover:hover)]:hover:scale-101",
                        i === 0 ? "bg-ink-500 text-white" : "bg-white",
                      )}
                    >
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-ink-500">
                        <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className={clsx("text-md block", i === 0 ? "text-ink-200" : "text-ink-300")}>{label}</span>
                        <span className="heading-sm block truncate leading-tight font-semibold">{value}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <OfficeDetails className="text-lg font-normal text-ink-300" />
            <div className="min-h-64 flex-1 overflow-hidden rounded-lg max-md:hidden">
              <ChatPicture question="Can the captions use our brand fonts?" answer="Yes. Send them with your first video." />
            </div>
          </div>
          <div className="enter-fade-up motion-safe:delay-[var(--enter-delay)]" style={{ "--enter-delay": "0.15s" } as CSSProperties}>
            <ContactForm />
          </div>
        </div>
      </section>
      <NextSteps />
    </main>
  );
}
