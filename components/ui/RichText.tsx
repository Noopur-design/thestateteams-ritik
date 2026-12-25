import clsx from "clsx";
import type { ReactNode } from "react";
import { getImage } from "@/lib/images";
import type { Block, Inline } from "@/lib/rich-text";
import { AuthorTile } from "./AuthorTile";
import { InlineVideo } from "./InlineVideo";
import { Link } from "./Link";
import { Media } from "./Media";
import { VideoPlayer } from "./VideoPlayer";

/** Shows a long text: articles, product updates and legal pages */
export const RichText = ({ blocks, className }: { blocks: Block[]; className?: string }) => (
  <div className={clsx("wysiwyg wysiwyg-xl slate-wysiwyg", className)}>
    <Blocks blocks={blocks} />
  </div>
);

const Blocks = ({ blocks }: { blocks: Block[] }) => blocks.map((block, i) => <BlockView key={i} block={block} />);

/** Images, videos and other parts that keep out of the text styling */
const Figure = ({ children }: { children: ReactNode }) => <div className="not-wysiwyg my-fluid-lg">{children}</div>;

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "p":
    case "h2":
    case "h3":
    case "h4": {
      const Tag = block.type;
      return (
        <Tag>
          <InlineText nodes={block.children} />
        </Tag>
      );
    }
    case "text":
      return <InlineText nodes={block.children} />;
    case "ul":
      return <ul>{listItems(block.items)}</ul>;
    case "ol":
      return (
        <ol start={block.start} type={block.marker}>
          {listItems(block.items)}
        </ol>
      );
    case "quote":
      return (
        <blockquote>
          <Blocks blocks={block.children} />
        </blockquote>
      );
    case "table":
      return block.isPlain ? (
        <PlainTable rows={block.rows} />
      ) : (
        <Figure>
          <Table rows={block.rows} hasHeader={block.hasHeader} />
        </Figure>
      );
    case "callout":
      return (
        <Figure>
          <aside className="flex flex-col items-start gap-fluid-md rounded-lg bg-neutral-300 p-fluid-lg in-data-callout-accent:bg-(--accent-color)">
            <blockquote className="heading-md my-0! text-pretty text-forest-500 in-data-callout-white:text-white">
              <q className="not-italic">{block.quote}</q>
            </blockquote>
            <AuthorTile name={block.name} role={block.role} photo={block.photo && getImage(block.photo.file, block.photo)} className="p-0!" />
          </aside>
        </Figure>
      );
    case "facts":
      return (
        <Figure>
          <ul className="@container flex list-none flex-col gap-2.5 p-0">
            {block.items.map(({ label, text }) => (
              <li key={label} className="grid items-baseline gap-2.5 rounded-md bg-neutral-300 p-5 @sm:grid-cols-8 @sm:gap-gutter @sm:py-fluid-sm">
                <p className="text-lg font-semibold text-forest-500 @sm:col-span-2 @sm:pl-fluid-sm">{label}</p>
                <p className="text-md-medium text-forest-300 @sm:col-span-6 @sm:pr-fluid-sm">{text}</p>
              </li>
            ))}
          </ul>
        </Figure>
      );
    case "image":
      return (
        <Figure>
          <figure className="w-full">
            <Media
              image={getImage(block.image, { alt: block.alt })}
              fit="natural"
              sizes="(min-width: 1000px) 62vw, 100vw"
              className="block w-full overflow-hidden rounded-sm"
            />
          </figure>
        </Figure>
      );
    case "inlineVideo":
      return (
        <Figure>
          <div className="w-full overflow-hidden rounded-sm">
            <InlineVideo video={block.video} objectFit="contain" layout="natural" />
          </div>
        </Figure>
      );
    case "videoPlayer":
      return (
        <Figure>
          <div className="overflow-hidden rounded-sm">
            <VideoPlayer video={block.video} autoplay={block.autoplay} />
          </div>
        </Figure>
      );
    case "youtube":
      return (
        <Figure>
          <div className="aspect-video w-full overflow-hidden rounded-sm">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${block.id}?rel=0&playsinline=1`}
              title="YouTube video"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="block size-full border-0"
            />
          </div>
        </Figure>
      );
    case "hr":
      return <hr />;
  }
}

const listItems = (items: Block[][]) =>
  items.map((blocks, i) => (
    <li key={i}>
      <Blocks blocks={blocks} />
    </li>
  ));

function Table({ rows, hasHeader }: { rows: Inline[][][]; hasHeader?: boolean }) {
  return (
    <div className="c-html-table text-sm font-normal text-forest-300">
      <div className="c-html-table_scroll">
        <table>
          <tbody>
            {rows.map((cells, i) => {
              const Cell = hasHeader && i === 0 ? "th" : "td";
              return (
                <tr key={i}>
                  {cells.map((cell, j) => (
                    <Cell key={j}>
                      <p>
                        <InlineText nodes={cell} />
                      </p>
                    </Cell>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** A table in the same style as the text around it. The first row has the titles. */
function PlainTable({ rows: [titles, ...rows] }: { rows: Inline[][][] }) {
  return (
    <table>
      <thead>
        <tr>
          {titles.map((title, i) => (
            <th key={i}>
              <InlineText nodes={title} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((cells, i) => (
          <tr key={i}>
            {cells.map((cell, j) => (
              <td key={j}>
                <InlineText nodes={cell} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Text with bold, italic, code and links */
export const InlineText = ({ nodes }: { nodes: Inline[] }) => nodes.map((node, i) => <InlineNode key={i} node={node} />);

function InlineNode({ node }: { node: Inline }) {
  if (typeof node === "string") return node;
  if ("br" in node) return <br />;
  if ("href" in node) {
    return (
      <Link href={node.href} {...(node.newTab && { target: "_blank", rel: "noopener noreferrer" })}>
        <InlineText nodes={node.children} />
      </Link>
    );
  }
  let content: ReactNode = node.text;
  if (node.code) content = <code>{content}</code>;
  if (node.bold) content = <strong>{content}</strong>;
  if (node.italic) content = <em>{content}</em>;
  return content;
}
