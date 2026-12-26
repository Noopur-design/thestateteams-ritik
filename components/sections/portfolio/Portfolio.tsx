"use client";

import { Play } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { ActionPanel } from "@/components/ui/ActionPanel";
import { ClipCard } from "@/components/ui/ClipCard";
import { IconButton } from "@/components/ui/IconButton";
import { Modal, type ModalHandle } from "@/components/ui/Modal";
import { getStarted, whatsappLink } from "@/content/links";
import { portfolio, usedCategories, type PortfolioClip } from "@/content/portfolio";
import { site } from "@/content/site";
import { motionPaused } from "@/lib/motion";

const buttons = [{ id: "", name: "All" }, ...usedCategories];

/** All clips, with a button for every category. The chosen one is in the address: /portfolio?category=podcasts */
export const Portfolio = () => (
  // The address is known only in the browser. Until then, and for search engines, all clips are there.
  <Suspense fallback={<Clips selected="" />}>
    <ClipsFromAddress />
  </Suspense>
);

function ClipsFromAddress() {
  const category = useSearchParams().get("category");
  return <Clips selected={usedCategories.some(({ id }) => id === category) ? category! : ""} />;
}

function Clips({ selected }: { selected: string }) {
  const modal = useRef<ModalHandle>(null);
  const [playing, setPlaying] = useState<PortfolioClip | null>(null);
  const category = usedCategories.find(({ id }) => id === selected);
  const count = portfolio.filter((clip) => !category || clip.category === selected).length;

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
        {buttons.map(({ id, name }) => (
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
        {portfolio.map((clip) => (
          <li key={clip.video.src} hidden={!!category && clip.category !== selected}>
            <button type="button" aria-label={`Play: ${clip.video.alt}`} onClick={(event) => play(clip, event.currentTarget)} className="group/card block w-full cursor-pointer text-left">
              <ClipCard video={clip.video}>
                {!category && (
                  <span className="text-lg absolute top-3 left-3 rounded-full bg-white px-3.5 py-2 leading-none font-semibold text-ink-500 max-sm:text-[0.9375rem] md:top-4 md:left-4 md:px-4 md:py-2.5">
                    {usedCategories.find(({ id }) => id === clip.category)?.name}
                  </span>
                )}
                <IconButton decorative icon={Play} variant="white" className="absolute! right-3 bottom-3 md:right-4 md:bottom-4" iconClassName="size-[70%] translate-x-px" />
              </ClipCard>
            </button>
          </li>
        ))}
      </ul>
      <ActionPanel
        href={whatsappLink(`Hi ${site.name}, I saw your portfolio. I would like clips from my ${category?.recordings ?? "videos"}.`) || getStarted.href}
        label={getStarted.label}
      >
        <strong className="font-semibold text-ink-500">Do you record something similar?</strong> Tell us what it is and how many clips you need.
      </ActionPanel>
      <Modal ref={modal} label={playing?.video.alt ?? "Clip"} trigger={null} className="is-clip" onClose={() => setPlaying(null)}>
        {playing && (
          <video key={playing.video.src} src={playing.video.src} poster={playing.video.poster} width={playing.video.width} height={playing.video.height} controls autoPlay loop playsInline className="block bg-ink-500" />
        )}
      </Modal>
    </>
  );
}
