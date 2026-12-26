"use client";

import { Play } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useLinks, useSite, useText, useVideo } from "@/components/cms/SiteProvider";
import { ActionPanel } from "@/components/ui/ActionPanel";
import { ClipCard } from "@/components/ui/ClipCard";
import { IconButton } from "@/components/ui/IconButton";
import { Modal, type ModalHandle } from "@/components/ui/Modal";
import { motionPaused } from "@/lib/motion";
import type { VideoData } from "@/lib/types";
import { ClipPlayer } from "./ClipPlayer";

type PortfolioClip = { id: string; category: string; video: VideoData };

/** The clips that are shown, and the categories that have one, so that no button leads to an empty page */
function usePortfolio() {
  const site = useSite();
  const video = useVideo();
  const clips = site.portfolio.flatMap<PortfolioClip>(({ id, category, mediaId, isHidden }) => {
    const found = isHidden ? null : video(mediaId);
    return found ? [{ id, category, video: found }] : [];
  });
  return { clips, categories: site.categories.filter(({ id }) => clips.some(({ category }) => category === id)) };
}

/** All clips, with a button for every category. The chosen one is in the address: /portfolio?category=podcasts */
export const Portfolio = () => (
  // The address is known only in the browser. Until then, and for search engines, all clips are there.
  <Suspense fallback={<Clips selected="" />}>
    <ClipsFromAddress />
  </Suspense>
);

function ClipsFromAddress() {
  const category = useSearchParams().get("category");
  const { categories } = usePortfolio();
  return <Clips selected={categories.some(({ id }) => id === category) ? category! : ""} />;
}

function Clips({ selected }: { selected: string }) {
  const modal = useRef<ModalHandle>(null);
  const [playing, setPlaying] = useState<PortfolioClip | null>(null);
  const { name } = useSite();
  const { clips, categories } = usePortfolio();
  const { getStarted, whatsappLink } = useLinks();
  const text = useText();
  const category = categories.find(({ id }) => id === selected);
  const count = clips.filter((clip) => !category || clip.category === selected).length;

  // The other clips rest while one plays
  useEffect(() => {
    if (!playing) return;
    const wasPaused = motionPaused.get();
    motionPaused.set(true);
    return () => motionPaused.set(wasPaused);
  }, [playing]);

  const select = (id: string) => window.history.replaceState(null, "", id ? `?category=${id}` : window.location.pathname);
  const play = (clip: PortfolioClip, card: HTMLElement) => {
    // The window gives the focus back to what had it before. After a click that would be the video, not the card.
    card.focus({ preventScroll: true });
    setPlaying(clip);
    modal.current?.open();
  };

  return (
    <>
      <div role="group" aria-label="Choose a category" className="mb-fluid-md flex flex-wrap gap-2 md:gap-2.5">
        {[{ id: "", name: "All" }, ...categories].map(({ id, name }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === selected}
            onClick={() => select(id)}
            className="text-md-medium min-h-11 cursor-pointer rounded-full bg-white px-4 leading-none lg:px-5 text-ink-500 transition-colors duration-(--transition-duration-fast) aria-pressed:bg-ink-500 aria-pressed:text-white md:[@media(hover:hover)]:not-aria-pressed:hover:bg-neutral-500"
          >
            {name}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">
        {count === 1 ? "Showing 1 clip" : `Showing ${count} clips`}
      </p>
      <ul className="grid list-none grid-cols-2 gap-gutter p-0 max-sm:gap-3 sm:grid-cols-4">
        {clips.map((clip) => (
          <li key={clip.id} hidden={!!category && clip.category !== selected}>
            <button
              type="button"
              aria-label={`Play: ${clip.video.alt ?? "clip"}`}
              onClick={(event) => play(clip, event.currentTarget)}
              className="group/card block w-full cursor-pointer text-left"
            >
              <ClipCard video={clip.video}>
                {!category && (
                  <span className="text-lg absolute top-3 left-3 rounded-full bg-white px-3.5 py-2 leading-none font-semibold text-ink-500 max-sm:text-[0.9375rem] md:top-4 md:left-4 md:px-4 md:py-2.5">
                    {categories.find(({ id }) => id === clip.category)?.name}
                  </span>
                )}
                <IconButton
                  decorative
                  icon={Play}
                  variant="white"
                  className="absolute! right-3 bottom-3 md:right-4 md:bottom-4"
                  iconClassName="size-[70%] translate-x-px"
                />
              </ClipCard>
            </button>
          </li>
        ))}
      </ul>
      <ActionPanel
        href={whatsappLink(`Hi ${name}, I saw your portfolio. I would like clips from my ${category?.recordings ?? "videos"}.`) || getStarted.href}
        label={getStarted.label}
      >
        <strong className="font-semibold text-ink-500">{text("portfolio.call.title")}</strong> {text("portfolio.call.text")}
      </ActionPanel>
      <Modal ref={modal} label={playing?.video.alt ?? "Clip"} trigger={null} className="is-clip" onClose={() => setPlaying(null)}>
        {playing && <ClipPlayer key={playing.id} video={playing.video} />}
      </Modal>
    </>
  );
}
