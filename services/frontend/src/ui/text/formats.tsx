import type { Element, ElementContent, Root, RootContent } from "hast";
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
const opening = /[([{“‘"«]+$/u;
const closing = /^[,.;:!?…)\]}”’"»]+/u;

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

      parent.children[index] = glue(parent.children, index, child);
    });
  }

  return group;
}

function glue(siblings: readonly RootContent[], index: number, formula: Element) {
  const math = span("inline-formula", [formula]);
  const before = siblings[index - 1];
  const after = siblings[index + 1];
  const parts: ElementContent[] = [math];

  if (before?.type === "text") {
    const prefix = before.value.match(opening)?.[0] ?? "";
    before.value = before.value.slice(0, before.value.length - prefix.length);
    parts.unshift({ type: "text", value: prefix });
  }

  if (after?.type === "text") {
    const suffix = after.value.match(closing)?.[0] ?? "";
    after.value = after.value.slice(suffix.length);
    parts.push({ type: "text", value: suffix });
  }

  const glued = parts.some((part) => part.type === "text" && part.value);

  return glued ? span("formula-glue", parts.filter(filled)) : math;
}

function filled(part: ElementContent) {
  return part.type !== "text" || part.value !== "";
}

function span(className: string, children: ElementContent[]): Element {
  return {
    type: "element",
    tagName: "span",
    properties: { className: [className] },
    children,
  };
}
