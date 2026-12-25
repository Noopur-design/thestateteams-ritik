import type { DetailedHTMLProps, HTMLAttributes } from "react";

/** Video elements from Mux, which are web components */
type MuxProps = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & Record<string, unknown>;

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "mux-video": MuxProps;
      "mux-player": MuxProps;
    }
  }
}
