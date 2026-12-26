import { WhatsAppIcon } from "@/components/icons/social";
import { Link } from "@/components/ui/Link";
import { whatsappLink } from "@/content/links";

/** The round button in the corner of every page. It appears once content/site.ts has a WhatsApp number. */
export const WhatsAppButton = () => {
  const href = whatsappLink();
  if (!href) return null;
  return (
    <Link
      href={href}
      aria-label="Chat with us on WhatsApp"
      className="fixed right-4 bottom-4 z-50 flex size-14 items-center justify-center rounded-full bg-slate text-forest-500 shadow-[0_8px_30px_rgba(6,25,26,0.3)] motion-safe:transition-transform motion-safe:duration-(--transition-duration-fast) motion-safe:hover:scale-108 md:right-6 md:bottom-6 md:size-16"
    >
      <WhatsAppIcon className="size-7 md:size-8" aria-hidden="true" />
    </Link>
  );
};
