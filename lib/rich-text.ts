/** Text inside a paragraph, heading or list item */
export type Inline = string | { text: string; bold?: boolean; italic?: boolean } | { href: string; children: Inline[]; newTab?: boolean };

/** One part of a long text */
export type Block = { type: "p" | "h2" | "h3" | "text"; children: Inline[] } | { type: "ul" | "ol"; items: Block[][] };
