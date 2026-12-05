import Markdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import { inline } from "./inline";

const extensions = [remarkGfm, remarkMath];
const math = [inline, rehypeKatex];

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

interface Props {
  text: unknown;
  compact?: boolean | "label";
}

export function Prose({ text, compact = false }: Props) {
  if (typeof text !== "string") {
    return null;
  }

  const normalized = text
    .replace(/R\$(?=\s*\d)/g, () => "R\\$")
    .replace(/\[math\]([\s\S]*?)\[\/math\]/gi, (_, tex) => `$${tex}$`)
    .replace(/\\\[([\s\S]*?)\\\]/g, (_, tex) => `\n\n$$\n${tex}\n$$\n\n`)
    .replace(/\\\(([\s\S]*?)\\\)/g, (_, tex) => `$${tex}$`);

  return (
    <Markdown
      remarkPlugins={extensions}
      rehypePlugins={math}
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
