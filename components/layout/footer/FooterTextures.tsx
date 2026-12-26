import type { CSSProperties } from "react";

/** The brand's diagonal colour bands behind the footer. Pure CSS, so they always match the palette. */
const bands: { color: string; clip: string }[] = [
  { color: "var(--color-forest-500)", clip: "polygon(0 26%, 100% 8%, 100% 100%, 0 100%)" },
  { color: "var(--color-coral)", clip: "polygon(0 54%, 100% 30%, 100% 100%, 0 100%)" },
  { color: "var(--color-cyan)", clip: "polygon(0 80%, 100% 54%, 100% 100%, 0 100%)" },
  { color: "var(--color-butter)", clip: "polygon(0 100%, 100% 80%, 100% 100%, 0 100%)" },
];

export function FooterTextures() {
  return (
    <div className="c-footer-textures pointer-events-none absolute inset-x-0 bottom-0 -z-1 overflow-hidden max-md:-top-28 md:-top-56" aria-hidden="true">
      {bands.map(({ color, clip }, i) => (
        <div key={i} className="absolute inset-0" style={{ background: color, clipPath: clip } as CSSProperties} />
      ))}
    </div>
  );
}
