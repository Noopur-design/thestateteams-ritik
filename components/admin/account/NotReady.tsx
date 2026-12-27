"use client";

import { useEffect, useState } from "react";
import { useIsOwnServer } from "@/components/admin/hosting";
import { Btn } from "@/components/admin/ui";
import type { Problem } from "@/lib/server/auth/panel-state";
import { CopyBtn } from "./fields";
import { LoginFrame } from "./LoginFrame";

const settings: Partial<Record<Problem, { name: string; text: string }>> = {
  secret: {
    name: "APP_SECRET",
    text: "The database is connected. For safe logins, the panel also needs a long random text of its own. Keep it to yourself and do not change it later.",
  },
  "setup-code": {
    name: "SETUP_CODE",
    text: "The database is connected. To make the first account you type a code that only you know, so that nobody else can be faster. It has at least 12 characters.",
  },
};

/** Says in plain words what is still missing in the settings of the hosting */
export function NotReady({ problem }: { problem: Problem }) {
  const setting = settings[problem];
  const isOwnServer = useIsOwnServer();
  const [example, setExample] = useState("");
  // Made in the browser, so nobody else has ever seen it
  useEffect(() => setExample(btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(problem === "secret" ? 48 : 15))))), [problem]);
  if (!setting)
    return (
      <LoginFrame title="The database does not answer">
        <p className="text-[0.9375rem] leading-normal text-pretty">
          {isOwnServer
            ? "Nothing is lost. Please try again in a minute. If it stays like this, type “clipbomber restart” in the terminal of the server, and then “clipbomber status”."
            : problem === "tables"
              ? "It is connected, but its tables are missing. Deploy the site again, which makes them. On your own computer, run: node scripts/migrate.mjs"
              : "Nothing is lost. Please try again in a minute. If it stays like this, look at the database in your hosting, or check the setting DATABASE_URL."}
        </p>
        <Btn tone="main" onClick={() => location.reload()}>
          Try again
        </Btn>
      </LoginFrame>
    );
  return (
    <LoginFrame title="One setting is missing" text={setting.text}>
      <ol className="grid list-decimal gap-2 pl-5 text-[0.9375rem] leading-normal">
        {isOwnServer ? (
          <li>
            In the terminal of the server, type <strong className="font-semibold">clipbomber set {setting.name}</strong>
          </li>
        ) : (
          <li>
            Open your project on Vercel, then Settings, then Environment Variables, and add one with the name{" "}
            <strong className="font-semibold">{setting.name}</strong>.
          </li>
        )}
        <li>For the value you can use this text, which your browser made just now:</li>
      </ol>
      <p className="min-h-12 rounded-[12px] bg-neutral-300 px-4 py-3 font-mono text-[0.875rem] leading-normal [overflow-wrap:anywhere]">{example}</p>
      <div className="flex flex-wrap gap-2">
        <CopyBtn text={example} />
        <CopyBtn text={setting.name} label="Copy the name" />
      </div>
      <p className="text-[0.9375rem] leading-normal text-pretty">
        {isOwnServer ? "Then open this page once more." : "Then deploy the site again, and open this page once more."}
      </p>
      <Btn tone="main" onClick={() => location.reload()}>
        Check again
      </Btn>
    </LoginFrame>
  );
}
