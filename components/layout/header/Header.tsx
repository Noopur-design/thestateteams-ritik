"use client";

import clsx from "clsx";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { useLinks, useSite } from "@/components/cms/SiteProvider";
import { Button } from "@/components/ui/Button";
import { Link } from "@/components/ui/Link";
import { useStore } from "@/hooks/useStore";
import { pageChange } from "@/lib/page-change";
import { headerShown } from "@/lib/page-entrance";
import { Logo } from "./Logo";
import { MenuDesktop } from "./MenuDesktop";
import { MenuMobile } from "./MenuMobile";
import { MenuToggle } from "./MenuToggle";
import { navigationOf, type MenuItem } from "./navigation";
import { useHeaderMode } from "./useHeaderMode";
import { useOverPrimarySection } from "./useOverPrimarySection";

const isInside = (href: string, pathname: string) => pathname === href || pathname.startsWith(`${href}/`);

/** The menu item that the page belongs to: its own page, or one of the links under it */
const findCurrent = (items: MenuItem[], pathname: string) =>
  items.findIndex(({ href, dropdown }) => {
    const links = dropdown ? [...dropdown.groups.flatMap((group) => group.links), ...(dropdown.tiles ?? [])] : [];
    return [href, ...links.map((link) => link.href)].some((link) => isInside(link, pathname));
  });

/** The fixed bar at the top of every page */
export function Header() {
  const site = useSite();
  const { getStarted } = useLinks();
  const items = useMemo(() => navigationOf(site), [site]);
  const root = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const change = useStore(pageChange, null);
  const isShown = useStore(headerShown, false);
  const isOverPrimary = useOverPrimarySection(root);
  const { list, toggle, mode, isMoving, isIconIn, isLoginGuarded, expand, shrink, pointerProps } = useHeaderMode();
  const [active, setActive] = useState<number | null>(null);
  const [isMenuOpen, setMenuOpen] = useState(false);
  const isCompact = mode === "compact";
  const hasDropdown = active !== null && !!items[active].dropdown;

  // Close everything when the header changes shape or another page is opened, also with the Back button
  const [closedFor, setClosedFor] = useState({ mode, change, pathname });
  if (closedFor.mode !== mode || closedFor.change !== change || closedFor.pathname !== pathname) {
    setClosedFor({ mode, change, pathname });
    if (closedFor.mode !== mode || closedFor.change !== change) setActive(null);
    if (change || closedFor.pathname !== pathname) setMenuOpen(false);
  }

  useEffect(() => {
    document.documentElement.classList.toggle("has-menu-open", isMenuOpen);
    if (!isMenuOpen) return;
    // The page lies behind the menu, so the Tab key must not lead into it
    const behind = document.querySelectorAll<HTMLElement>("[data-router-container], [data-behind-menu]");
    behind.forEach((element) => (element.inert = true));

    const open = new AbortController();
    const close = () => setMenuOpen(false);
    // A tablet that is turned may get the wide header, which has no such menu
    window.matchMedia("(width >= 1200px)").addEventListener("change", close, { signal: open.signal });
    // A link to the page that is open already changes nothing else
    const onClick = ({ target }: Event) => {
      const link = (target as Element).closest<HTMLAnchorElement>("#header-nav-mobile a[href]");
      if (link?.origin === window.location.origin && link.pathname === window.location.pathname) close();
    };
    document.addEventListener("click", onClick, { signal: open.signal });
    return () => {
      open.abort();
      behind.forEach((element) => (element.inert = false));
    };
  }, [isMenuOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (isMenuOpen) setMenuOpen(false);
      else if (hasDropdown) setActive(null);
      else if (mode === "expanded") shrink();
      else return;
      event.preventDefault();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });

  // On the home page the logo starts the page over, including the intro
  const onLogoClick = (event: MouseEvent) => {
    if (pathname !== "/" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    try {
      sessionStorage.removeItem("intro-played");
    } catch {
      // Without storage the intro plays anyway
    }
    window.location.reload();
  };

  return (
    <header
      ref={root}
      className={clsx(
        "c-header",
        isShown && "is-in",
        isCompact && "is-compact",
        mode === "expanded" && "is-expanded",
        isMoving && "is-flipping",
        isIconIn && "is-icon-in",
        isLoginGuarded && "is-login-guarded",
        isOverPrimary && "is-theme-primary",
        hasDropdown && "is-dropdown-open",
      )}
      {...pointerProps}
    >
      <div className="c-header_container">
        <div className="c-header_inner">
          <Link href="/" className="c-header_logo" aria-label={`${site.name} home`} onClick={onLogoClick}>
            <Logo />
          </Link>
          <div className="c-header_end">
            <div className="c-header_menu max-lg:hidden">
              <MenuDesktop
                items={items}
                current={findCurrent(items, change?.to.pathname ?? pathname)}
                active={active}
                onActiveChange={setActive}
                list={list}
                isCompact={isCompact}
                isBusy={isCompact || isMoving}
              />
            </div>
            <div className="c-header_actions">
              <div className="relative flex h-full items-center">
                <MenuToggle
                  ref={toggle}
                  className="z-1 max-lg:hidden"
                  label={mode === "expanded" ? "Close menu" : "Open menu"}
                  aria-expanded={mode === "expanded"}
                  aria-controls="header-nav"
                  aria-hidden={!isCompact}
                  tabIndex={isCompact ? 0 : -1}
                  onMouseEnter={() => expand()}
                  onClick={(event) => expand({ focus: event.detail === 0 })}
                />
              </div>
              <Button href={getStarted.href} className="c-header_cta z-10 max-sm:hidden">
                <span>{getStarted.label}</span>
              </Button>
              <MenuToggle
                className="lg:hidden"
                label={isMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMenuOpen}
                aria-controls="header-nav-mobile"
                onClick={() => setMenuOpen(!isMenuOpen)}
              />
            </div>
          </div>
          <div className="c-header_bg" />
          <div className="c-header_overlay" onClick={() => setMenuOpen(false)} />
        </div>
      </div>
      <MenuMobile items={items} isOpen={isMenuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}
