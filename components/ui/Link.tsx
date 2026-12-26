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

const isInternal = (href: string) => href.startsWith("/") && !href.startsWith("//");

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
      href={href}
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
