import type { Element, ElementContent, Root } from "hast";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { inline } from "~/ui/content/inline";
import Markdown, { type Props } from "./markdown";

export { Markdown };

const syntax = [remarkGfm, remarkMath];
const notation = [inline, rehypeKatex];
const previews = [...notation, groupMath];
const reading = [...notation, () => groupMath(true)];

export function Formula({ groupInline, ...props }: Props & { groupInline?: boolean }) {
  return (
    <Markdown
      {...props}
      remarkPlugins={syntax}
      rehypePlugins={
        props.compact === "preview" ? previews : groupInline ? reading : notation
      }
    />
  );
}

function groupMath(inlineOnly = false) {
  function group(parent: Root | Element) {
    parent.children.forEach((child, index) => {
      if (child.type !== "element") {
        return;
      }

      const classes = child.properties.className;
      if (inlineOnly && Array.isArray(classes) && classes.includes("katex-display")) {
        return;
      }

      if (!Array.isArray(classes) || !classes.includes("katex")) {
        group(child);
        return;
      }

      const math = span("inline-formula", [child]);
      const next = parent.children[index + 1];
      const suffix = next?.type === "text" && next.value.match(/^[,.;:!?…)\]]+/u)?.[0];
      parent.children[index] = math;

      if (suffix && next.type === "text") {
        parent.children[index] = span("formula-suffix", [
          math,
          { type: "text", value: suffix },
        ]);
        next.value = next.value.slice(suffix.length);
      }
    });
  }

  return group;
}

function span(className: string, children: ElementContent[]): Element {
  return {
    type: "element",
    tagName: "span",
    properties: { className: [className] },
    children,
  };
}
