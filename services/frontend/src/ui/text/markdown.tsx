import Markdown, { type Options } from "react-markdown";
import remarkGfm from "remark-gfm";

import { inline } from "~/ui/content/inline";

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
  compact?: boolean | "label";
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
      remarkPlugins={remarkPlugins}
      rehypePlugins={rehypePlugins}
      allowElement={(element) => {
        if (compact === "label" && ["a", "img"].includes(element.tagName)) {
          return false;
        }

        return !compact || !containers.has(element.tagName);
      }}
      unwrapDisallowed={Boolean(compact)}
    >
      {normalized}
    </Markdown>
  );
}
