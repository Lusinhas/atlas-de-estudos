import { Suspense } from "react";
import { Formula, Markdown } from "~/ui/text/formats";

interface Props {
  text: unknown;
  compact?: boolean | "label";
}

const plain = /^[\p{L}\p{N}][\p{L}\p{M}\p{N} ,.!?;:()“”‘’…%–—-]*$/u;

export function Prose({ text, compact }: Props) {
  if (typeof text !== "string" || !text.trim()) {
    return null;
  }

  if (plain.test(text) && !/www\.|^\d{1,9}[.)] | $/i.test(text)) {
    return compact ? text : <p>{text}</p>;
  }

  const Renderer = /\$|\\[[(]|\[math\]/i.test(text) ? Formula : Markdown;

  return (
    <Suspense fallback={text}>
      <Renderer text={text} compact={compact} />
    </Suspense>
  );
}
