import type { ReactNode } from "react";
import type { Block, Inline } from "@/lib/rich-text";
import { Link } from "./Link";

/** Shows a long text, such as the privacy policy */
export const RichText = ({ blocks }: { blocks: Block[] }) => (
  <div className="wysiwyg wysiwyg-xl accent-wysiwyg">
    <Blocks blocks={blocks} />
  </div>
);

const Blocks = ({ blocks }: { blocks: Block[] }) => blocks.map((block, i) => <BlockView key={i} block={block} />);

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "p":
    case "h2":
    case "h3": {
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
    case "ol": {
      const Tag = block.type;
      return (
        <Tag>
          {block.items.map((blocks, i) => (
            <li key={i}>
              <Blocks blocks={blocks} />
            </li>
          ))}
        </Tag>
      );
    }
  }
}

/** Text with bold, italic and links */
const InlineText = ({ nodes }: { nodes: Inline[] }) => nodes.map((node, i) => <InlineNode key={i} node={node} />);

function InlineNode({ node }: { node: Inline }) {
  if (typeof node === "string") return node;
  if ("href" in node) {
    return (
      <Link href={node.href} {...(node.newTab && { target: "_blank", rel: "noopener noreferrer" })}>
        <InlineText nodes={node.children} />
      </Link>
    );
  }
  let content: ReactNode = node.text;
  if (node.bold) content = <strong>{content}</strong>;
  if (node.italic) content = <em>{content}</em>;
  return content;
}
