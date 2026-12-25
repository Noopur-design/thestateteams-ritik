"use client";

import clsx from "clsx";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Link } from "@/components/ui/Link";
import { useStore } from "@/hooks/useStore";
import { isBelow } from "@/lib/breakpoints";
import { screenSize } from "@/lib/device";
import { pageChange } from "@/lib/page-change";
import { headerShown } from "@/lib/page-entrance";
import { Logo } from "./Logo";
import { MenuDesktop } from "./MenuDesktop";
import { MenuMobile } from "./MenuMobile";
import { MenuToggle } from "./MenuToggle";
import type { MenuItem } from "./navigation";
import { useHeaderMode } from "./useHeaderMode";
import { useOverPrimarySection } from "./useOverPrimarySection";

const isInside = (href: string, pathname: string) => pathname === href || pathname.startsWith(`${href}/`);

/** The menu item that the page belongs to: its own page, or one of the links under it */
const findCurrent = (items: MenuItem[], pathname: string) =>
  items.findIndex(({ href, dropdown }) => {
    const links = dropdown ? [...dropdown.groups.flatMap((group) => group.links), ...(dropdown.tiles ?? [])] : [];
    return [href, ...links.map((link) => link.href)].some((link) => isInside(link, pathname));
  });

const NO_SIZE = { width: 0, height: 0 };

/** The fixed bar at the top of every page */
export function Header({ items }: { items: MenuItem[] }) {
  const root = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const change = useStore(pageChange, null);
  const isShown = useStore(headerShown, false);
  const isBelowLg = useStore(screenSize, NO_SIZE).width > 0 && isBelow("lg");
  const isOverPrimary = useOverPrimarySection(root);
  const { list, toggle, mode, isMoving, isIconIn, isLoginGuarded, expand, shrink, pointerProps } = useHeaderMode();
  const [active, setActive] = useState<number | null>(null);
  const [isMenuOpen, setMenuOpen] = useState(false);
  const isCompact = mode === "compact";
  const hasDropdown = active !== null && !!items[active].dropdown;

  // Close everything when the header changes shape or another page is opened
  const [closedFor, setClosedFor] = useState({ mode, change });
  if (closedFor.mode !== mode || closedFor.change !== change) {
    setClosedFor({ mode, change });
    setActive(null);
    if (change) setMenuOpen(false);
  }

  useEffect(() => {
    document.documentElement.classList.toggle("has-menu-open", isMenuOpen);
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
    sessionStorage.removeItem("intro-played");
    window.location.reload();
  };

  const isLogoHidden = !(isBelowLg && isMenuOpen) && (isCompact || (isBelowLg && mode === "expanded"));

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
          <Link href="/" className="c-header_logo" aria-label="Slate home" onClick={onLogoClick}>
            <Logo isHidden={isLogoHidden} />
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
                <a href="https://app.slateteams.com/auth/login" target="_blank" rel="noopener" className="text-lg c-header_login z-2">
                  <span>Log in</span>
                </a>
              </div>
              <Button href="/get-in-touch" className="c-header_cta z-10 max-sm:hidden">
                <span>Request a demo</span>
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
