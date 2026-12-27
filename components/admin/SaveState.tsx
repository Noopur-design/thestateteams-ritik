"use client";

import { useState } from "react";
import { UnsavedList, useAdmin } from "./AdminProvider";
import { Btn, Sheet } from "./ui";

/** Says in the top bar whether everything that was changed is saved */
export function SaveState() {
  const { saving, tryAgain, dropRefused } = useAdmin();
  const [isOpen, setOpen] = useState(false);
  if (!saving) return <p className="text-[0.8125rem] leading-tight text-ink-300 max-sm:hidden">Saved in this browser only</p>;
  const { state, refused } = saving;
  if (state !== "refused")
    return (
      <p role="status" className={`text-[0.8125rem] leading-tight ${state === "offline" ? "font-medium text-[#b42318]" : "text-ink-300"}`}>
        {state === "saved" ? "Saved" : state === "saving" ? "Saving …" : "Not saved yet, no connection"}
      </p>
    );
  return (
    <>
      <Btn size="sm" tone="warn" onClick={() => setOpen(true)}>
        Not saved
      </Btn>
      <Sheet
        title="This is not saved yet"
        isOpen={isOpen}
        onClose={() => setOpen(false)}
        size="sm"
        footer={
          <>
            <Btn
              tone="warn"
              onClick={() => {
                dropRefused();
                setOpen(false);
              }}
            >
              Forget it
            </Btn>
            <Btn
              onClick={() => {
                tryAgain();
                setOpen(false);
              }}
            >
              Try again
            </Btn>
            <Btn tone="main" onClick={() => setOpen(false)}>
              Correct it
            </Btn>
          </>
        }
      >
        <UnsavedList items={refused} />
        <p className="mt-4 text-[0.9375rem] leading-normal text-pretty text-ink-300">
          You still see it here, but nobody else does. Correct it, and it is saved by itself. Or forget it and go back to what was saved before.
        </p>
      </Sheet>
    </>
  );
}
