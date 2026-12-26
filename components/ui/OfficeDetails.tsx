import { site } from "@/content/site";

/** Where we are. While content/site.ts has no email address or office yet, the examples stand in for them, without a link. */
export const OfficeDetails = ({ className }: { className?: string }) => (
  <address className={`flex max-w-[30ch] flex-col gap-2 leading-[1.4] text-pretty not-italic ${className ?? ""}`}>
    {!site.contact.email && <span>{site.examples.email}</span>}
    <span>{site.contact.address || site.examples.address}</span>
  </address>
);
