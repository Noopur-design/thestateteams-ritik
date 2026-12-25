import acceptableUseText from "@/content/legal/acceptable-use-policy.json";
import dpaText from "@/content/legal/dpa.json";
import privacyText from "@/content/legal/privacy.json";
import selfServeTermsText from "@/content/legal/self-serve-subscription-terms.json";
import termsText from "@/content/legal/terms.json";
import type { Block } from "./rich-text";

export type LegalText = {
  title: string;
  /** For search results and link previews */
  description: string;
  /** Day of the last change, e.g. "2026-11-20" */
  updated: string;
  body: Block[];
};

export const privacy = privacyText as LegalText;
export const terms = termsText as LegalText;
export const dpa = dpaText as LegalText;
export const acceptableUse = acceptableUseText as LegalText;
export const selfServeTerms = selfServeTermsText as LegalText;
