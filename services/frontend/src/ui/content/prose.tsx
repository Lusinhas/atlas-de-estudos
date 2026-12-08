import { createContext, Suspense, useContext, useEffect } from "react";
import { hasMath, loadMath } from "~/ui/math";
import { Formula, Markdown } from "~/ui/text/formats";
import type { Props as MarkdownProps } from "~/ui/text/markdown";

interface Props {
  text: unknown;
  compact?: MarkdownProps["compact"];
}

export const GroupInlineMath = createContext(false);

function MathText({ text, compact }: MarkdownProps) {
  const groupInline = useContext(GroupInlineMath) || compact === "result";
  useEffect(loadMath, []);

  return <Formula text={text} compact={compact} groupInline={groupInline} />;
}

const plain = /^[\p{L}\p{N}(][\p{L}\p{M}\p{N} ,.!?;:()/"'“”‘’…%–—-]*$/u;

export function Prose({ text: source, compact }: Props) {
  const text = typeof source === "string" ? source.replace(/[\uFFF9-\uFFFB]/g, "") : "";
  if (!text.trim()) {
    return null;
  }

  const hasLink = /https?:\/\/|www\./i.test(text);
  if (
    plain.test(text) &&
    (compact === "citation" || !hasLink) &&
    !/^\d{1,9}[.)] | $/.test(text)
  ) {
    return compact ? text : <p>{text}</p>;
  }

  const Renderer = hasMath(text) ? MathText : Markdown;

  return (
    <Suspense fallback={text}>
      <Renderer text={text} compact={compact} />
    </Suspense>
  );
}
