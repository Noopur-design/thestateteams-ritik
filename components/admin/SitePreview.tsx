"use client";

import clsx from "clsx";
import { Eye, Maximize2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Btn, IconBtn, Sheet, Tabs } from "@/components/admin/ui";
import { Skeleton, SkeletonLines } from "@/components/ui/Skeleton";
import { createStore } from "@/lib/store";

/** The words that the preview scrolls to. A field sets them when the cursor goes into it. */
const spot = createStore<{ words: string }>({ words: "" });
export const showInPreview = (words: string) => spot.set({ words: words.replaceAll("*", "") });

type Device = "phone" | "computer";
const widths: Record<Device, number> = { phone: 390, computer: 1280 };
const devices: { value: Device; label: string }[] = [
  { value: "phone", label: "Phone" },
  { value: "computer", label: "Computer" },
];

const WIDE = "(width >= 1120px)";
const listenWide = (listener: () => void) => {
  const query = matchMedia(WIDE);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
};
/** Whether the preview fits next to the fields */
const useIsWide = () =>
  useSyncExternalStore(
    listenWide,
    () => matchMedia(WIDE).matches,
    () => false,
  );

const plain = (text: string | null) => (text ?? "").replace(/\s+/g, " ").trim().toLowerCase();

/** Scrolls the page inside the frame to the first visible element that says exactly this */
function scrollTo(frame: HTMLIFrameElement | null, words: string) {
  const view = frame?.contentWindow;
  const wanted = plain(words);
  if (!view || !wanted) return;
  const elements = view.document.querySelectorAll<HTMLElement>("main :is(h1, h2, h3, p, a, q, span, li, th), footer :is(h2, p, a)");
  const found = [...elements].find((element) => element.offsetHeight > 2 && plain(element.textContent) === wanted);
  if (found) view.scrollTo({ top: Math.max(0, found.getBoundingClientRect().top + view.scrollY - 140), behavior: "instant" });
}

const PreviewSkeleton = () => (
  <div className="absolute inset-0 grid content-start gap-4 bg-neutral-300 p-6 pt-14">
    <Skeleton className="h-8 w-4/5 rounded-[8px]" />
    <Skeleton className="h-8 w-3/5 rounded-[8px]" />
    <SkeletonLines widths={["95%", "70%"]} className="text-[0.875rem]" />
    <Skeleton className="h-10 w-2/5 rounded-full" />
    <Skeleton className="mt-3 aspect-9/16 w-3/5 max-w-56 justify-self-center rounded-[20px]" />
  </div>
);

/** The page of the site with all changes that are not published yet, scaled to the space there is */
function Frame({ path, device, className }: { path: string; device: Device; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  /** The page that is there. Another one needs another placeholder. */
  const [loaded, setLoaded] = useState("");
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([{ contentRect }]) => setSize({ width: contentRect.width, height: contentRect.height }));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => spot.listen(({ words }) => scrollTo(frame.current, words)), []);
  // The preview needs neither the intro nor the question about cookies
  const onLoad = useCallback(() => {
    setLoaded(path);
    const page = frame.current?.contentDocument;
    if (!page) return;
    const style = page.createElement("style");
    style.textContent = "#cc-main{display:none!important}html{scrollbar-width:none!important;scrollbar-gutter:auto!important}";
    page.head.append(style);
    window.setTimeout(() => scrollTo(frame.current, spot.get().words), 600);
  }, [path]);
  const scale = size.width / widths[device];
  return (
    <div ref={box} className={clsx("relative overflow-hidden rounded-[20px] bg-white ring-1 ring-ink-500/12", className)}>
      {loaded !== path && <PreviewSkeleton />}
      {scale > 0 && (
        <iframe
          key={path}
          ref={frame}
          title="Preview of the website"
          src={`${path}?preview=draft`}
          onLoad={onLoad}
          className="origin-top-left border-0"
          style={{ width: widths[device], height: size.height / scale, transform: `scale(${scale})` }}
        />
      )}
    </div>
  );
}

const skipIntro = () => {
  if (typeof window !== "undefined") sessionStorage.setItem("intro-played", "1");
};

/**
 * Fields with a live preview of the page: next to them on a wide screen, behind a button on a small one.
 * It shows the draft, so every change is visible before it is published.
 */
export function WithPreview({ path, children }: { path: string; children: ReactNode }) {
  const [device, setDevice] = useState<Device>("phone");
  const [isOpen, setOpen] = useState(false);
  const isWide = useIsWide();
  useEffect(skipIntro, []);
  useEffect(() => () => spot.set({ words: "" }), [path]);
  return (
    <div className={clsx("grid items-start gap-5", isWide && "grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_22rem]")}>
      <div className="grid min-w-0 gap-5">{children}</div>
      {isWide ? (
        <aside aria-label="Preview" className="sticky top-20 flex h-[calc(100dvh-6.5rem)] flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <Tabs label="Show the preview as on a" items={devices} value={device} onChange={setDevice} />
            <IconBtn icon={Maximize2} label="Open a large preview" tone="outline" onClick={() => setOpen(true)} />
          </div>
          <Frame path={path} device={device} className="min-h-0 grow" />
          <p className="text-[0.8125rem] leading-snug text-ink-300">With your changes. Visitors see them after you publish.</p>
        </aside>
      ) : (
        <Btn icon={Eye} tone="main" onClick={() => setOpen(true)} className="sticky bottom-4 z-10 justify-self-end shadow-[0_6px_24px_rgba(6,25,26,0.3)]">
          Preview
        </Btn>
      )}
      <Sheet title="Preview with your changes" isOpen={isOpen} onClose={() => setOpen(false)} size="lg">
        <Tabs label="Show the preview as on a" items={devices} value={device} onChange={setDevice} />
        <Frame path={path} device={device} className={clsx("mt-3 h-[calc(100dvh-12rem)]", device === "phone" && "mx-auto max-w-[24rem]")} />
      </Sheet>
    </div>
  );
}
