import { Button } from "@/components/ui/Button";
import { Link } from "@/components/ui/Link";
import { getUpdates, type Update } from "@/lib/updates";
import { UpdateTags } from "./UpdateTags";

const COUNT = 9;

/** Cards of the newest updates, below an update */
export const MoreUpdates = ({ current }: { current: Update }) => (
  <section className="rounded-lg bg-neutral-500 px-unit-md py-fluid-2xl md:px-container-sm">
    <h2 className="heading-md mb-fluid-2xl text-center text-forest-500">New in Slate</h2>
    <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
      {getUpdates()
        .filter((update) => update !== current)
        .slice(0, COUNT)
        .map((update) => (
          <li key={update.slug}>
            <UpdateCard update={update} />
          </li>
        ))}
    </ul>
    <div className="mt-fluid-xl flex justify-center">
      <Button href="/whats-new">See all</Button>
    </div>
  </section>
);

const UpdateCard = ({ update }: { update: Update }) => (
  <Link
    href={`/whats-new/${update.slug}`}
    className="relative isolate flex h-full flex-col justify-between gap-fluid-md rounded-lg p-unit-md before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:origin-center before:transform-gpu before:rounded-lg before:bg-neutral-300 before:transition-[transform,scale,background-color] before:duration-(--transition-duration-fast) before:ease-bounce before:content-[''] max-sm:min-h-[222px] sm:min-h-[292px] md:[@media(hover:hover)]:hover:before:scale-102"
  >
    <p className="heading-sm relative text-pretty text-forest-500 max-sm:max-w-[26ch]">{update.title}</p>
    <div className="relative flex flex-wrap items-center gap-[13px]">
      <UpdateTags update={update} />
    </div>
  </Link>
);
