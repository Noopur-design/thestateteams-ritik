import type { ReactNode } from "react";
import { CursorWord } from "@/components/ui/CursorWord";
import { CarouselHeader } from "./CarouselHeader";

/** Title above the customer quotes. `action` is an optional button on the right. */
export const BrandsHeader = ({ action }: { action?: ReactNode }) => (
  <CarouselHeader action={action}>
    <h2>
      <CursorWord>
        More than <strong>400 brands</strong> have already made Slate part of their daily workflow.
      </CursorWord>
    </h2>
  </CarouselHeader>
);
