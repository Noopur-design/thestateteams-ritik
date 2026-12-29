"use client";

import clsx from "clsx";
import { ChevronDown, ExternalLink } from "lucide-react";
import { useState, type CSSProperties, type MouseEvent } from "react";
import { useLinks } from "@/components/cms/SiteProvider";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Link } from "@/components/ui/Link";
import { useAnimatedDetails } from "@/hooks/useAnimatedDetails";
import { useTwoFrames } from "@/hooks/useTwoFrames";
import { moreLinks, type MenuItem, type MenuLink, type MenuTile } from "./navigation";

const stagger = (index: number) => ({ "--stagger-index": index }) as CSSProperties;
const linkProps = (href: string) => (href.startsWith("/") ? { href } : { href, target: "_blank", rel: "noopener" });

/** The full-screen menu for small screens */
export function MenuMobile({ items, isOpen, onClose }: { items: MenuItem[]; isOpen: boolean; onClose: () => void }) {
  const { getStarted } = useLinks();
  const [expanded, setExpanded] = useState<number | null>(null);
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    if (isOpen) setExpanded(null); // start with everything folded
  }

  return (
    <div className="c-menu-mobile" id="header-nav-mobile" data-lenis-prevent="true">
      <div className="c-menu-mobile_inner">
        <div className="c-menu-mobile_content">
          <nav aria-label="Mobile" className="c-menu-mobile_nav">
            <ul className="c-menu-mobile_list">
              {items.map((item, i) => (
                <li key={item.href} className="c-menu-mobile_item" style={stagger(items.length - 1 - i)}>
                  {item.dropdown ? (
                    <Section item={item} isOpen={expanded === i} instant={!isOpen} onToggle={() => setExpanded(expanded === i ? null : i)} />
                  ) : (
                    <Link href={item.href} className="c-menu-mobile_link">
                      <span>{item.label}</span>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            <ul className="c-menu-mobile_more">
              {moreLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
            {/* From tablets on, this button stands in the header */}
            <div className="c-menu-mobile_cta sm:hidden">
              <Button href={getStarted.href} size="lg" fullWidth>
                <span>{getStarted.label}</span>
              </Button>
            </div>
          </nav>
        </div>
      </div>
      <div className="c-menu-mobile_overlay" onClick={onClose} />
    </div>
  );
}

function Section({ item, isOpen, instant, onToggle }: { item: MenuItem; isOpen: boolean; instant: boolean; onToggle: () => void }) {
  const { details, content } = useAnimatedDetails(isOpen, { instant });
  const isIn = useTwoFrames(isOpen);
  const { groups, tiles } = item.dropdown!;

  return (
    <details ref={details} className={clsx("c-menu-mobile_details", isOpen && "is-open", isIn && "is-in")}>
      <summary
        className="c-menu-mobile_summary"
        onClick={(event: MouseEvent) => {
          event.preventDefault();
          onToggle();
        }}
      >
        {item.label}
        <div className="c-menu-mobile_summary_icon">
          <IconButton
            decorative
            icon={ChevronDown}
            className="[--button-rounded-bg:var(--color-neutral-300)] [--button-rounded-fg:var(--color-ink-500)] in-[.is-open]:[--button-rounded-bg:var(--color-ink-500)] in-[.is-open]:[--button-rounded-fg:var(--color-white)]"
          />
        </div>
      </summary>
      <div ref={content}>
        {groups.map((group) =>
          group.title ? (
            <div key={group.title} className="c-menu-mobile_group">
              <p className="c-menu-mobile_group-title">{group.title}</p>
              <LinkList links={group.links} />
            </div>
          ) : (
            <LinkList key={item.href} links={group.links} />
          ),
        )}
        {tiles && (
          <ul className="c-menu-mobile_tiles">
            {tiles.map((tile) => (
              <Tile key={tile.href} {...tile} />
            ))}
          </ul>
        )}
        {item.viewAll && (
          <div className="c-menu-mobile_view-all">
            <Button href={item.href} variant="accent">
              <span>{item.viewAll}</span>
            </Button>
          </div>
        )}
      </div>
    </details>
  );
}

const LinkList = ({ links }: { links: MenuLink[] }) => (
  <ul className="c-menu-mobile_children">
    {links.map((link, i) => (
      <li key={link.href} className="c-menu-mobile_child" style={stagger(i)}>
        <Link {...linkProps(link.href)} className="c-menu-mobile_child-link">
          <span className="c-menu-mobile_child-icon" aria-hidden="true">
            {link.icon}
          </span>
          <span className="c-menu-mobile_child-text">{link.label}</span>
        </Link>
      </li>
    ))}
  </ul>
);

function Tile({ href, label, description, color }: MenuTile) {
  return (
    <li className={clsx("c-menu-mobile_tile", color ? "is-light-text" : "is-wide")} style={color ? ({ "--tile-accent": color } as CSSProperties) : undefined}>
      <Link {...linkProps(href)} className="c-menu-mobile_tile-link" aria-label={label} />
      <div className="c-menu-mobile_tile-header">
        <span className="c-menu-mobile_tile-title">{label}</span>
        {!href.startsWith("/") && <ExternalLink className="c-menu-mobile_tile-external" strokeWidth={1.75} aria-hidden="true" />}
      </div>
      <p className="c-menu-mobile_tile-description">{description}</p>
    </li>
  );
}
