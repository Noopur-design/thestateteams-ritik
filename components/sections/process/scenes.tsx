import type { CSSProperties, ReactNode } from "react";
import { InlineVideo } from "@/components/ui/InlineVideo";
import { Media } from "@/components/ui/Media";
import type { SceneName } from "@/content/process";
import { homeMedia, portfolioMedia, serviceMedia } from "@/content/media";

/** The scenes measure themselves in cqi (hundredths of their own width), so they look the same at every size */
const Scene = ({ background, className, children }: { background: string; className?: string; children: ReactNode }) => (
  <div className={`@container relative size-full overflow-hidden ${background}`} aria-hidden="true">
    <div className={`size-full ${className ?? ""}`}>{children}</div>
  </div>
);

const bubble = "w-fit max-w-[68cqi] rounded-[6cqi] px-[5cqi] py-[3.6cqi] text-[6.4cqi] leading-[1.25] font-medium tracking-[-0.01em]";

/** A client writes to us */
export const ChatScene = ({ question, answer }: { question: string; answer: string }) => (
  <Scene background="bg-gold" className="flex flex-col justify-center gap-[3.5cqi] p-[7cqi]">
    <div className="flex items-end gap-[2.5cqi]">
      <div className="size-[13cqi] shrink-0 overflow-hidden rounded-full">
        <Media image={portfolioMedia[5]} sizes="80px" className="size-full" />
      </div>
      <p className={`${bubble} rounded-bl-[1cqi] bg-white text-forest-500`}>{question}</p>
    </div>
    <p className={`${bubble} self-end rounded-br-[1cqi] bg-forest-500 text-white`}>{answer}</p>
  </Scene>
);

/** One frame after the other is chosen from a recording */
const PickScene = () => (
  <Scene background="bg-forest-500" className="flex items-center justify-center gap-[4cqi] px-[7cqi]">
    {[portfolioMedia[1], portfolioMedia[12], portfolioMedia[9]].map((image, i) => (
      <div key={image.src} className="c-pick_frame aspect-9/16 min-w-0 flex-1 overflow-hidden rounded-[3.5cqi]" style={{ "--index": i } as CSSProperties}>
        <Media image={image} sizes="200px" className="size-full" />
      </div>
    ))}
  </Scene>
);

/** One shot, from landscape to vertical */
const EditScene = () => (
  <Scene background="bg-aqua" className="flex items-center justify-center gap-[4cqi]">
    {["aspect-video w-[34cqi]", "aspect-square w-[20cqi]", "aspect-9/16 w-[29cqi] ring-[1cqi] ring-orange"].map((shape) => (
      <div key={shape} className={`overflow-hidden rounded-[2.5cqi] ${shape}`}>
        <Media image={homeMedia.reframe} sizes="400px" className="size-full" />
      </div>
    ))}
  </Scene>
);

/** The finished clip on a phone. The picture has a hole where the screen is. */
const PostScene = () => (
  <Scene background="bg-lavender">
    <div className="absolute top-[-8%] left-1/2 aspect-1092/1286 w-[104%] -translate-x-1/2">
      <Media image={homeMedia.phone} className="peer absolute inset-0 z-1" sizes="(min-width: 1000px) 45vw, 90vw" />
      <div className="absolute top-[13.108%] left-[32.7%] h-[65%] w-[35.31%] overflow-hidden">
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
