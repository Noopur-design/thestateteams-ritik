"use client";

import { useEffect } from "react";
import type { CookieConsentConfig } from "vanilla-cookieconsent";
import { preloaderDismissed } from "@/lib/page-entrance";
import { wait } from "@/lib/maths";

const config: CookieConsentConfig = {
  mode: "opt-out",
  revision: 1,
  cookie: { name: "cc_cookie", expiresAfterDays: 182, sameSite: "Lax" },
  guiOptions: {
    consentModal: { layout: "box", position: "bottom right", equalWeightButtons: false },
    preferencesModal: { layout: "box", equalWeightButtons: false, flipButtons: true },
  },
  categories: {
    necessary: { enabled: true, readOnly: true },
    analytics: { enabled: true, autoClear: { cookies: [{ name: /^_ga/ }, { name: "_gid" }, { name: /^_gat/ }] } },
    marketing: { enabled: true, autoClear: { cookies: [{ name: /^_gcl_/ }, { name: "_fbp" }, { name: "_fbc" }] } },
  },
  language: {
    default: "en",
    translations: {
      en: {
        consentModal: {
          title: "Cookie Settings",
          description: 'We use cookies to enhance your experience, analyze site traffic and deliver personalized content. Read our <a href="/privacy">privacy policy</a>.',
          acceptAllBtn: "Accept all",
          acceptNecessaryBtn: "Reject all",
          showPreferencesBtn: "Manage preferences",
        },
        preferencesModal: {
          title: "Cookie settings",
          acceptAllBtn: "Accept all",
          acceptNecessaryBtn: "Reject all",
          savePreferencesBtn: "Save preferences",
          closeIconLabel: "Close",
          sections: [
            { description: "Choose which cookies Slate can use on this browser." },
            { title: "Necessary", description: "Required for the site to work. These cookies are always on.", linkedCategory: "necessary" },
            { title: "Analytics", description: "Helps us understand how the site is used, including Google Analytics.", linkedCategory: "analytics" },
            { title: "Marketing & Advertising", description: "Used to measure ads. Ad pixels belong in this category.", linkedCategory: "marketing" },
          ],
        },
      },
    },
  },
};

/** Cookie banner, shown shortly after the intro. Any button with data-consent-preferences opens its settings. */
export function CookieConsent() {
  useEffect(() => {
    const abort = new AbortController();
    const start = (async () => {
      await preloaderDismissed();
      await wait(1000);
      const consent = await import("vanilla-cookieconsent");
      if (!abort.signal.aborted) await consent.run(config);
      return consent;
    })();
    document.addEventListener(
      "click",
      (event) => {
        if (!(event.target as Element).closest("[data-consent-preferences]")) return;
        event.preventDefault();
        void start.then((consent) => consent.showPreferences());
      },
      { signal: abort.signal },
    );
    return () => abort.abort();
  }, []);

  return null;
}
