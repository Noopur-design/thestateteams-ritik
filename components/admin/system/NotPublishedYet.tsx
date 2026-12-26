"use client";

import { Btn } from "@/components/admin/ui";

/** Under words that are saved, but not on the site */
export const NotPublishedYet = ({ text, onPublish }: { text: string; onPublish: () => void }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-[#fff1d6] p-4">
    <p className="min-w-0 basis-60 grow text-[0.875rem] leading-snug text-pretty text-[#7a4b00]">{text}</p>
    <Btn tone="main" size="sm" className="min-h-10" onClick={onPublish}>
      Publish these words
    </Btn>
  </div>
);
