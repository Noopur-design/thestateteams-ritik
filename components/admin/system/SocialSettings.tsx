"use client";

import { useAdmin } from "@/components/admin/AdminProvider";
import { BtnLink, Panel } from "@/components/admin/ui";
import { CheckedInput } from "./CheckedInput";
import { checkProfile, tidyProfile, type Profile } from "./checks";

const profiles: { id: Profile; name: string; example: string; hint: string }[] = [
  { id: "instagram", name: "Instagram", example: "https://www.instagram.com/…", hint: "The full address, or the name with an @." },
  { id: "youtube", name: "YouTube", example: "https://www.youtube.com/@…", hint: "The full address, or the name of the channel with an @." },
  { id: "linkedin", name: "LinkedIn", example: "https://www.linkedin.com/company/…", hint: "The full address of the company page." },
];

/** The icons at the end of every page */
export function SocialSettings() {
  const { site, change } = useAdmin();
  return (
    <Panel title="Social profiles" text="Each one shows as an icon in the footer. An empty field has no icon.">
      <div className="grid gap-5">
        {profiles.map(({ id, name, example, hint }) => {
          const value = site.social[id];
          const isUsable = !!value && !checkProfile(id)(value);
          return (
            <div key={id} className="flex flex-wrap items-start gap-3">
              <CheckedInput
                className="min-w-0 basis-72 grow"
                label={name}
                hint={hint}
                placeholder={example}
                inputMode="url"
                autoCapitalize="none"
                autoComplete="off"
                check={checkProfile(id)}
                tidy={(text) => tidyProfile(id, text)}
                value={value}
                onChange={(next) => change("social", (now) => ({ ...now, [id]: next }), "Changed the social profiles")}
              />
              {isUsable && (
                <BtnLink href={value} target="_blank" tone="outline" className="sm:mt-6" aria-label={`Open the ${name} profile`}>
                  Open the profile
                </BtnLink>
              )}
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
