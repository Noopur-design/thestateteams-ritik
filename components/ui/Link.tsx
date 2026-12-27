"use client";

import NextLink from "next/link";
import type { AnchorHTMLAttributes, ReactNode, Ref } from "react";
import { useNavigate } from "@/components/layout/PageTransitions";
import { smoothScroll } from "@/lib/smooth-scroll";

export type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  children?: ReactNode;
  ref?: Ref<HTMLAnchorElement>;
};

/** Addresses can come from the panel, so they are read like a browser does: "/\\example.com" and "//example.com" lead to another site */
const NOWHERE = "https://nowhere.invalid";
function read(href: string) {
  try {
    return new URL(href, NOWHERE);
  } catch {
    return undefined;
  }
}
const isInternal = (href: string) => href.startsWith("/") && read(href)?.origin === NOWHERE;
/** Never "javascript:" or "data:" */
const isSafe = (href: string) => ["https:", "http:", "mailto:", "tel:"].includes(read(href)?.protocol ?? "");

/** A link to anywhere: pages of this site fade between each other, #links scroll smoothly, other sites open in a new tab */
export function Link({ href, onClick, ...props }: LinkProps) {
  const navigate = useNavigate();

  if (isInternal(href) && props.target !== "_blank" && !props.download) {
    return (
      <NextLink
        href={href}
        onClick={onClick}
        onNavigate={(event) => {
          event.preventDefault();
          navigate(href);
        }}
        {...props}
      />
    );
  }

  return (
    <a
      href={isSafe(href) ? href : undefined}
      {...(href.startsWith("https://") && { target: "_blank", rel: "noopener" })}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || !href.startsWith("#") || href === "#") return;
        const target = document.getElementById(decodeURIComponent(href.slice(1)));
        if (!target) return;
        event.preventDefault();
        history.pushState(null, "", href);
        smoothScroll.scrollToElement(target);
      }}
      {...props}
    />
  );
}
