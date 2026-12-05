import katex from "katex";
import { useEffect, useRef } from "react";
import "katex/dist/katex.min.css";
import "./layout.css";

export function Expression({
  source,
  display = false,
}: {
  source: string;
  display?: boolean;
}) {
  const host = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const target = host.current;
    if (!target || source.length > 2_000) {
      return;
    }

    try {
      katex.render(source, target, {
        displayMode: display,
        trust: false,
        maxExpand: 200,
        maxSize: 12,
        throwOnError: true,
        strict: "ignore",
        output: "htmlAndMathml",
      });
    } catch {
      target.textContent = source;
    }
  }, [source, display]);

  return source.length > 2_000 ? (
    <code>{source}</code>
  ) : (
    <span ref={host} className={display ? "study-equation" : undefined} />
  );
}
