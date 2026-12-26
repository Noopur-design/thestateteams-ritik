import { Mic } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Media } from "@/components/ui/Media";
import type { SceneName } from "@/content/process";
import { landscapeShot, podcastMoments, serviceMedia } from "@/content/media";

/** The scenes measure themselves in cqi (hundredths of their own width), so they look the same at every size */
const Scene = ({ background, className, children }: { background: string; className?: string; children: ReactNode }) => (
  <div className={`@container relative size-full overflow-hidden ${background}`} aria-hidden="true">
    <div className={`size-full ${className ?? ""}`}>{children}</div>
  </div>
);

const bubble = "w-fit max-w-[68cqi] rounded-[6cqi] px-[5cqi] py-[3.6cqi] text-[6.4cqi] leading-[1.25] font-medium tracking-[-0.01em]";

/** A client writes to us */
export const ChatScene = ({ question, answer }: { question: string; answer: string }) => (
  <Scene background="bg-accent-soft" className="flex flex-col justify-center gap-[3.5cqi] p-[7cqi]">
    <div className="flex items-end gap-[2.5cqi]">
      <span className="flex size-[13cqi] shrink-0 items-center justify-center rounded-full bg-accent">
        <Mic className="size-[6.5cqi]" strokeWidth={2} />
      </span>
      <p className={`${bubble} rounded-bl-[1cqi] bg-white text-ink-500`}>{question}</p>
    </div>
    <p className={`${bubble} self-end rounded-br-[1cqi] bg-ink-500 text-white`}>{answer}</p>
  </Scene>
);

/** One frame after the other is chosen from a recording */
const PickScene = () => (
  <Scene background="bg-ink-500" className="flex items-center justify-center gap-[4cqi] px-[7cqi]">
    {podcastMoments.map((image, i) => (
      <div key={image.src} className="c-pick_frame aspect-9/16 min-w-0 flex-1 overflow-hidden rounded-[3.5cqi]" style={{ "--index": i } as CSSProperties}>
        <Media image={image} sizes="200px" className="size-full" />
      </div>
    ))}
  </Scene>
);

/** One shot, from landscape to vertical. The position keeps the speaker in the frame. */
const crops = [
  { shape: "aspect-video w-[38cqi]", position: "50% 50%" },
  { shape: "aspect-square w-[20cqi]", position: "14% 50%" },
  { shape: "aspect-9/16 w-[27cqi] ring-[1cqi] ring-accent", position: "27% 50%" },
];
const EditScene = () => (
  <Scene background="bg-neutral-500" className="flex items-center justify-center gap-[3.5cqi]">
    {crops.map(({ shape, position }) => (
      <div key={shape} className={`overflow-hidden rounded-[2.5cqi] ${shape}`}>
        <Media image={landscapeShot} position={position} sizes="500px" className="size-full" />
      </div>
    ))}
  </Scene>
);

/** The finished clip on a phone */
const PostScene = () => (
  <Scene background="bg-accent-soft" className="flex justify-center pt-[8cqi]">
    <div className="h-fit w-[38cqi] rounded-[6cqi] bg-ink-500 p-[1.8cqi] shadow-[0_3cqi_9cqi_rgba(6,25,26,0.3)]">
      <div className="aspect-9/19 overflow-hidden rounded-[4.4cqi]">
        <InlineVideo video={serviceMedia.talkingHead.sample} />
      </div>
    </div>
  </Scene>
);

const scenes: Record<SceneName, () => ReactNode> = {
  chat: () => <ChatScene question="100 clips a month from our podcast?" answer="Sure. How long is each episode?" />,
  pick: PickScene,
  edit: EditScene,
  post: PostScene,
};

export const ProcessScene = ({ name }: { name: SceneName }) => {
  const Picture = scenes[name];
  return <Picture />;
};
