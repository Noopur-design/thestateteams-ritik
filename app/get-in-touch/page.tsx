import { ExternalLink, MessageCircle } from "lucide-react";
import type { CSSProperties } from "react";
import { ContactForm } from "@/components/sections/contact/ContactForm";
import { Button } from "@/components/ui/Button";
import { SplitLines } from "@/components/ui/SplitLines";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Get in Touch | Slate", "The AI Content Creation Platform for Social Teams.");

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
                If you’re interested in learning more about what Slate can do for your business, drop us a note and someone from our team will be in touch.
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
            <SupportTile />
          </div>
          <div className="enter-fade-up motion-safe:delay-[var(--enter-delay)]" style={later}>
            <ChatTile />
          </div>
        </div>
      </div>
    </main>
  );
}

const SupportTile = () => (
  <article className="neutral @container flex flex-col justify-between gap-fluid-2xl rounded-lg bg-neutral-500 p-fluid-md">
    <h2 className="heading-md max-w-[18ch] text-pretty text-forest-500">Looking for technical or product support?</h2>
    <div className="flex flex-wrap gap-fluid-sm @max-lg:flex-col">
      <Button
        href="https://support.slateteams.com/en/"
        target="_blank"
        rel="noopener"
        variant="white"
        fullWidth
        className={`min-w-0 flex-1 ${tileButton}`}
      >
        Help Center
        <ExternalLink className="size-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
      </Button>
      <Button
        href="mailto:support@slateteams.com?subject=I%20need%20help%20with:%20"
        variant="white"
        fullWidth
        className={`min-w-0 flex-1 ${tileButton}`}
      >
        support@slateteams.com
      </Button>
    </div>
  </article>
);

/** The chat service is not part of this site, so the button does nothing yet. Open the chat from here once there is one. */
const ChatTile = () => (
  <article className="flex h-full flex-col justify-between gap-fluid-2xl rounded-lg bg-gold p-fluid-md">
    <h2 className="heading-md max-w-[20ch] text-pretty text-forest-500">
      Chat with someone
      <br />
      Live
    </h2>
    <Button variant="white" fullWidth className={tileButton}>
      Open the chat
      <MessageCircle className="size-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
    </Button>
  </article>
);
