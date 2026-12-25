import { Mail, Phone } from "lucide-react";
import type { CSSProperties } from "react";
import { ContactForm } from "@/components/sections/contact/ContactForm";
import { Button } from "@/components/ui/Button";
import { SplitLines } from "@/components/ui/SplitLines";
import { viewPricing } from "@/content/links";
import { site } from "@/content/site";
import type { Icon } from "@/lib/page-content";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Contact Our Team",
  "Tell us what you record and how many clips you need each month. We will help you find the short-form production plan that fits.",
);

const later = { "--enter-delay": "0.2s" } as CSSProperties;
const tileButton = "after:bg-white md:[@media(hover:hover)]:hover:after:bg-white";

export default function GetInTouchPage() {
  return (
    <main>
      <div className="pt-safe-header">
        <section id="contact-form" className="container-sm">
          <div className="grid grid-cols-1 gap-fluid-2xl md:grid-cols-2 md:items-start">
            <div className="flex flex-col items-start gap-fluid-md">
              <SplitLines>
                <h1 className="heading-lg text-forest-500">Get in Touch</h1>
              </SplitLines>
              <p className="enter-fade text-lg max-w-[30ch] text-forest-300">
                Tell us what you record and how many clips you need each month. Someone from our team will reply with the plan that fits.
              </p>
            </div>
            <div className="enter-fade-up flex flex-col gap-fluid-md motion-safe:delay-[var(--enter-delay)]" style={later}>
              <ContactForm />
            </div>
          </div>
        </section>
      </div>
      <div className="container-sm mt-fluid-3xl mb-fluid-xl">
        <div className="grid grid-cols-1 gap-gutter md:grid-cols-2">
          <div className="enter-fade-up">
            <ContactTile />
          </div>
          <div className="enter-fade-up motion-safe:delay-[var(--enter-delay)]" style={later}>
            <PricingTile />
          </div>
        </div>
      </div>
    </main>
  );
}

/** The email address and phone number come from content/site.ts */
const ContactTile = () => {
  const { email, phone } = site.contact;
  return (
    <article id="contact-details" className="neutral @container flex h-full flex-col justify-between gap-fluid-2xl rounded-lg bg-neutral-500 p-fluid-md">
      <h2 className="heading-md max-w-[18ch] text-pretty text-forest-500">Prefer to write or call us directly?</h2>
      <div className="flex flex-wrap gap-fluid-sm @max-lg:flex-col">
        <ContactButton icon={Mail} label="Email" value={email} href={`mailto:${email}`} />
        <ContactButton icon={Phone} label="Phone" value={phone} href={`tel:${phone.replace(/[^+\d]/g, "")}`} />
      </div>
    </article>
  );
};

/** A button with an address or number, or its reserved place while there is none */
const ContactButton = ({ icon: Icon, label, value, href }: { icon: Icon; label: string; value: string; href: string }) => {
  const icon = <Icon className="size-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />;
  if (!value)
    return (
      <p className="text-md-medium flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-white/50 px-5 py-2.5 text-forest-300">
        {label}: coming soon
        {icon}
      </p>
    );
  return (
    <Button href={href} variant="white" fullWidth className={`min-w-0 flex-1 ${tileButton}`}>
      {value}
      {icon}
    </Button>
  );
};

const PricingTile = () => (
  <article className="flex h-full flex-col justify-between gap-fluid-2xl rounded-lg bg-gold p-fluid-md">
    <h2 className="heading-md max-w-[20ch] text-pretty text-forest-500">Not sure how many clips you need?</h2>
    <Button href={viewPricing.href} variant="white" fullWidth className={tileButton}>
      Compare the plans
    </Button>
  </article>
);
