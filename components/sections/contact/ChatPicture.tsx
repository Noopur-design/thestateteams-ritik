import { Mic } from "lucide-react";

const bubble = "w-fit max-w-[68cqi] rounded-[6cqi] px-[5cqi] py-[3.6cqi] text-[6.4cqi] leading-[1.25] font-medium tracking-[-0.01em]";

/** A client writes to us. Sizes are in cqi, hundredths of the width of the picture. */
export const ChatPicture = ({ question, answer }: { question: string; answer: string }) => (
  <div className="@container size-full overflow-hidden bg-accent-soft" aria-hidden="true">
    <div className="flex size-full flex-col justify-center gap-[3.5cqi] p-[7cqi]">
      <div className="flex items-end gap-[2.5cqi]">
        <span className="flex size-[13cqi] shrink-0 items-center justify-center rounded-full bg-accent">
          <Mic className="size-[6.5cqi]" strokeWidth={2} />
        </span>
        <p className={`${bubble} rounded-bl-[1cqi] bg-white text-ink-500`}>{question}</p>
      </div>
      <p className={`${bubble} self-end rounded-br-[1cqi] bg-ink-500 text-white`}>{answer}</p>
    </div>
  </div>
);
