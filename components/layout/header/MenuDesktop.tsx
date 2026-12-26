"use client";

import clsx from "clsx";
import { ExternalLink } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { Badge } from "@/components/ui/Badge";
import { Link } from "@/components/ui/Link";
import { Media } from "@/components/ui/Media";
import { useTwoFrames } from "@/hooks/useTwoFrames";
import { prefersReducedMotion } from "@/lib/device";
import { gsap } from "@/lib/gsap";
import { pageChange } from "@/lib/page-change";
import type { MenuItem, MenuLink, MenuTile } from "./navigation";

const EASE = "power2.inOut";
const duration = (seconds: number) => (prefersReducedMotion() ? 0 : seconds);
const stagger = (index: number, style?: object) => ({ "--stagger-index": index, ...style }) as CSSProperties;
const linkProps = (href: string) => (href.startsWith("/") ? { href } : { href, target: "_blank", rel: "noopener" });

type Props = {
  items: MenuItem[];
  /** Index of the item of the current page, or -1 */
  current: number;
  /** Index of the item under the pointer, whose dropdown is open */
  active: number | null;
  onActiveChange: (index: number | null) => void;
  list: RefObject<HTMLUListElement | null>;
  isCompact: boolean;
  /** Ignores the pointer while the header is changing shape */
  isBusy: boolean;
};

/** The menu bar with its sliding highlight and dropdowns */
export function MenuDesktop({ items, current, active, onActiveChange, list, isCompact, isBusy }: Props) {
  /** After a click the menu closes, and stays closed until the pointer has left that item */
  const locked = useRef<number | null>(null);
  const inner = useRef<HTMLDivElement>(null);
  const sizeBefore = useRef({ width: 0, height: 0 });
  const dropdown = active !== null && items[active].dropdown ? active : null;

  useEffect(
    () =>
      pageChange.listen((change) => {
        if (change) locked.current = [...(list.current?.querySelectorAll("[data-menu-item]") ?? [])].findIndex((item) => item.matches(":hover"));
      }),
    [list],
  );

  const activate = (index: number) => {
    if (isBusy || index === active || index === locked.current) return;
    locked.current = null;
    if (inner.current) sizeBefore.current = { width: inner.current.offsetWidth, height: inner.current.offsetHeight };
    onActiveChange(index);
  };

  return (
    <div className="c-menu-desktop" onMouseLeave={() => !isBusy && onActiveChange(null)}>
      <nav aria-label="Main" id="header-nav">
        <ul ref={list} className="c-menu-desktop_list" inert={isCompact}>
          <Highlight items={items} active={active} list={list} />
          {items.map((item, i) => (
            <li
              key={item.href}
              data-menu-item=""
              className={clsx("c-menu-desktop_item", item.dropdown && "has-children", i === active && "is-active", i === current && "is-current")}
              aria-current={i === current ? "page" : undefined}
              // Reacts to real movement only, not to the page changing under a resting pointer
              onPointerMove={() => activate(i)}
              onMouseLeave={() => (locked.current = null)}
            >
              <Link href={item.href} className="c-menu-desktop_link">
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Panel items={items} open={dropdown} inner={inner} sizeBefore={sizeBefore} />
    </div>
  );
}

/** The pill behind the active item. It carries its own white copy of the labels. */
function Highlight({ items, active, list }: Pick<Props, "items" | "active" | "list">) {
  const pill = useRef<HTMLLIElement>(null);
  const track = useRef<HTMLSpanElement>(null);
  const wasActive = useRef(false);

  useLayoutEffect(() => {
    if (!pill.current || !track.current) return;
    const item = active === null ? null : list.current?.querySelectorAll<HTMLElement>("[data-menu-item]")[active];
    if (item) {
      const elements = [pill.current, track.current];
      // Coming from nowhere, it appears in place instead of sliding in
      if (!wasActive.current) for (const element of elements) element.style.transition = "none";
      pill.current.style.setProperty("--indicator-x", `${item.offsetLeft}px`);
      pill.current.style.setProperty("--indicator-width", `${item.offsetWidth}px`);
      track.current.style.translate = `-${item.offsetLeft}px 0`;
      void pill.current.offsetHeight;
      for (const element of elements) element.style.transition = "";
    }
    pill.current.classList.toggle("is-active", !!item);
    wasActive.current = !!item;
  }, [active, list]);

  return (
    <li ref={pill} className="c-menu-desktop_indicator" aria-hidden="true">
      <span ref={track} className="c-menu-desktop_indicator-track">
        <span className="c-menu-desktop_indicator-fit">
          {items.map((item) => (
            <span key={item.href} className="c-menu-desktop_indicator-label c-menu-desktop_link">
              <span>{item.label}</span>
            </span>
          ))}
        </span>
      </span>
    </li>
  );
}

type PanelProps = {
  items: MenuItem[];
  open: number | null;
  inner: RefObject<HTMLDivElement | null>;
  sizeBefore: RefObject<{ width: number; height: number }>;
};

/** The white panel that holds the dropdowns and changes size between them */
function Panel({ items, open, inner, sizeBefore }: PanelProps) {
  const scale = useRef<HTMLDivElement>(null);
  /** The dropdown in the panel. It stays there until the panel has faded out. */
  const [shown, setShown] = useState<number | null>(null);
  if (open !== null && open !== shown) setShown(open);

  const previous = useRef<number | null>(null);
  useLayoutEffect(() => {
    const box = inner.current;
    if (!scale.current || !box) return;
    const from = previous.current;
    previous.current = open ?? shown;

    if (open === null) {
      if (shown === null) return;
      gsap.to(scale.current, {
        scale: 0.95,
        opacity: 0,
        duration: duration(0.3),
        ease: EASE,
        overwrite: true,
        onComplete: () => {
          previous.current = null;
          setShown(null);
        },
      });
      return;
    }
    if (from === null) {
      gsap.fromTo(scale.current, { scale: 0.95, opacity: 0 }, { scale: 1, opacity: 1, duration: duration(0.4), ease: EASE, overwrite: true });
      return;
    }
    gsap.to(scale.current, { scale: 1, opacity: 1, duration: duration(0.3), ease: EASE, overwrite: true });
    if (from === open) return;
    gsap.killTweensOf(box);
    gsap.set(box, { clearProps: "width,height" });
    const { offsetWidth: width, offsetHeight: height } = box;
    gsap.fromTo(box, sizeBefore.current, { width, height, duration: duration(0.4), ease: EASE, clearProps: "width,height" });
  }, [open, shown, inner, sizeBefore]);

  return (
    <div className={clsx("c-menu-desktop_panel", shown !== null && "is-open")}>
      <div ref={scale} className="c-menu-desktop_panel-scale">
        <div ref={inner} className="c-menu-desktop_panel-inner">
          <div className="c-menu-desktop_panel-scroll" data-lenis-prevent="">
            {items.map((item, i) => item.dropdown && <Dropdown key={item.href} {...item.dropdown} isShown={i === shown} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

function Dropdown({ groups, tiles, isShown }: NonNullable<MenuItem["dropdown"]> & { isShown: boolean }) {
  const isIn = useTwoFrames(isShown);
  const [hovered, setHovered] = useState<number | null>(null);
  const { links } = groups[0];
  const hasImages = links.some((link) => link.image);
  const type = tiles ? "has-spotlight" : hasImages ? "has-featured-image" : "has-grouped-columns";

  return (
    <div className={clsx("c-menu-desktop_dropdown", type, isShown && "is-active", isIn && "is-in")}>
      {groups.length > 1 ? (
        <div className="c-menu-desktop_grouped">
          {groups.map((group) => (
            <div key={group.title} className="c-menu-desktop_grouped-column">
              <p className="c-menu-desktop_grouped-title">{group.title}</p>
              <LinkList links={group.links} className="c-menu-desktop_grouped-list" />
            </div>
          ))}
        </div>
      ) : (
        <LinkList links={links} className={tiles && "c-menu-desktop_spotlight-list"} onHover={setHovered} />
      )}
      {hasImages && (
        <div>
          <div className="c-menu-desktop_dropdown-image" aria-hidden="true">
            <div className="c-menu-desktop_dropdown-image-frame">
              <ImageStack links={links} shown={isShown ? hovered : null} />
            </div>
          </div>
        </div>
      )}
      {tiles && (
        <ul className="c-menu-desktop_spotlight-tiles">
          {tiles.map((tile, i) => (
            <Tile key={tile.href} {...tile} index={i} />
          ))}
        </ul>
      )}
    </div>
  );
}

function LinkList({ links, className, onHover }: { links: MenuLink[]; className?: string; onHover?: (index: number) => void }) {
  return (
    <ul className={clsx("c-menu-desktop_dropdown-list", className)}>
      {links.map((link, i) => (
        <li key={link.href} className="c-menu-desktop_dropdown-item" style={stagger(i)} onMouseEnter={() => onHover?.(i)}>
          <Link {...linkProps(link.href)} className="c-menu-desktop_dropdown-link">
            <span className="c-menu-desktop_dropdown-icon" aria-hidden="true">
              {link.icon}
            </span>
            <span className="c-menu-desktop_dropdown-text">
              {link.description ? (
                <>
                  <LabelWithBadge label={link.label} badge={link.badge} />
                  <span className="c-menu-desktop_dropdown-description">{link.description}</span>
                </>
              ) : (
                <span className="c-menu-desktop_dropdown-label">{link.label}</span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function LabelWithBadge({ label, badge }: { label: string; badge?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  // When the label wraps, its box is wider than its first line. This pulls the badge back next to the words.
  useEffect(() => {
    if (!badge || !root.current) return;
    const align = () => {
      if (!root.current || !text.current?.offsetWidth) return;
      const range = document.createRange();
      range.selectNodeContents(text.current);
      const line = range.getClientRects()[0];
      const box = text.current.getBoundingClientRect();
      if (!line || !box.width) return;
      const gap = (box.right - line.right) / (box.width / text.current.offsetWidth);
      root.current.style.setProperty("--badge-pull", `${gap > 1 ? gap : 0}px`);
    };
    const observer = new ResizeObserver(align);
    observer.observe(root.current);
    void document.fonts.ready.then(align);
    return () => observer.disconnect();
  }, [badge]);

  return (
    <span ref={root} className="c-menu-desktop_dropdown-label">
      <span ref={text} className="c-menu-desktop_dropdown-label-text">
        {label}
      </span>
      {badge && <Badge className="c-menu-desktop_dropdown-badge text-sm">{badge}</Badge>}
    </span>
  );
}

/** Pictures on top of each other. The one for the hovered link slides in over the rest. */
function ImageStack({ links, shown }: { links: MenuLink[]; shown: number | null }) {
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const top = useRef(1);

  useEffect(() => {
    const all = layers.current.filter((layer) => layer !== null);
    if (shown === null) {
      all.forEach((layer, i) => {
        layer.classList.remove("is-active");
        layer.classList.toggle("is-default", i === 0);
        layer.style.zIndex = "";
      });
      top.current = 1;
      return;
    }
    const layer = layers.current[shown];
    const isAlreadyShown = layer?.classList.contains("is-default") && !all.some((other) => other.classList.contains("is-active"));
    if (!layer || isAlreadyShown) return;
    layer.style.zIndex = String(++top.current);
    layer.classList.remove("is-default", "is-active");
    void layer.offsetWidth; // restart the animation if this layer was shown before
    layer.classList.add("is-active");
  }, [shown]);

  return links.map((link, i) => (
    <div key={link.href} ref={(element) => void (layers.current[i] = element)} className="c-menu-desktop_dropdown-image-layer">
      {link.image && <Media image={link.image} sizes="300px" position="50% 25%" className="size-full" />}
    </div>
  ));
}

function Tile({ href, label, description, color, index }: MenuTile & { index: number }) {
  const isExternal = !href.startsWith("/");
  return (
    <li className={clsx("c-menu-desktop_spotlight-tile", color ? "is-light-text" : "is-wide")} style={stagger(index, color ? { "--tile-accent": color } : undefined)}>
      <Link {...linkProps(href)} className="c-menu-desktop_spotlight-tile-link" aria-label={label} />
      <div className="c-menu-desktop_spotlight-tile-header">
        <span className="c-menu-desktop_spotlight-tile-title">{label}</span>
        {isExternal && <ExternalLink className="c-menu-desktop_spotlight-tile-external" strokeWidth={1.75} aria-hidden="true" />}
      </div>
      <p className="c-menu-desktop_spotlight-tile-description">{description}</p>
    </li>
  );
}
