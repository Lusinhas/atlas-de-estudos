import Markdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import { inline } from "./inline";

const extensions = [remarkGfm, remarkMath];
const math = [inline, rehypeKatex];

export function Prose({ text }: { text: unknown }) {
  if (typeof text !== "string") {
    return null;
  }

  const normalized = text
    .replace(/R\$(?=\s*\d)/g, () => "R\\$")
    .replace(/\[math\]([\s\S]*?)\[\/math\]/gi, (_, tex) => `$${tex}$`)
    .replace(/\\\[([\s\S]*?)\\\]/g, (_, tex) => `\n\n$$\n${tex}\n$$\n\n`)
    .replace(/\\\(([\s\S]*?)\\\)/g, (_, tex) => `$${tex}$`);

  return (
    <Markdown remarkPlugins={extensions} rehypePlugins={math}>
      {normalized}
    </Markdown>
  );
}
