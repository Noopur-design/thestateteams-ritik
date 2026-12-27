import { site } from "@/content/site";

/** Hands facts from lib/structured-data.ts to search engines. They need full addresses, so there is nothing until the site has one. */
export const StructuredData = ({ facts }: { facts: (() => object)[] }) =>
  site.url ? (
    <script
      type="application/ld+json"
      // Without "<", no text from the panel can end the script and start another one
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ "@context": "https://schema.org", "@graph": facts.map((fact) => fact()) }).replace(/</g, "\\u003c"),
      }}
    />
  ) : null;
