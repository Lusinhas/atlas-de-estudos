import Markdown, { type Components, type Options } from "react-markdown";
import remarkGfm from "remark-gfm";

import { inline } from "~/ui/content/inline";

const resultGlyphs: Components = {
  span({ node: _node, children, ...attributes }) {
    const ellipsis = attributes.className === "minner" && children === "⋯";
    return <span {...attributes}>{ellipsis ? "…" : children}</span>;
  },
};

const extensions = [remarkGfm];
const marks = [inline];

const containers = new Set([
  "p",
  "div",
  "section",
  "aside",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "ul",
  "ol",
  "li",
  "blockquote",
  "pre",
  "hr",
]);

export interface Props extends Pick<Options, "remarkPlugins" | "rehypePlugins"> {
  text: string;
  compact?: boolean | "result" | "label" | "item" | "citation" | "preview";
}

export default function MarkdownContent({
  text,
  compact = false,
  remarkPlugins = extensions,
  rehypePlugins = marks,
}: Props) {
  const normalized = text
    .replace(/R\$(?=\s*\d)/g, () => "R\\$")
    .replace(/\[math\]([\s\S]*?)\[\/math\]/gi, (_, tex) => `$${tex}$`)
    .replace(/\\\[([\s\S]*?)\\\]/g, (_, tex) => `\n\n$$\n${tex}\n$$\n\n`)
    .replace(/\\\(([\s\S]*?)\\\)/g, (_, tex) => `$${tex}$`);

  return (
    <Markdown
      components={compact === "result" ? resultGlyphs : undefined}
      remarkPlugins={remarkPlugins}
      rehypePlugins={rehypePlugins}
      allowElement={(element) => {
        if (compact === "item") {
          return element.tagName !== "p";
        }

        if (
          (compact === "result" || compact === "label") &&
          ["a", "img"].includes(element.tagName)
        ) {
          return false;
        }

        if (compact === "citation" && element.tagName === "a") {
          const offset = element.position?.start.offset;
          return offset !== undefined && ["[", "<"].includes(normalized.charAt(offset));
        }

        return !compact || !containers.has(element.tagName);
      }}
      unwrapDisallowed={Boolean(compact)}
    >
      {normalized}
    </Markdown>
  );
}
