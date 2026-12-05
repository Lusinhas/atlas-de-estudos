import katex from "katex";
import { createContext, type ReactNode, useContext } from "react";
import "katex/dist/katex.min.css";
import { productDots, useFormulaFit } from "../math";

export const FormulaDisplay = createContext<
  ((tex: string, proseAfter?: boolean) => ReactNode) | undefined
>(undefined);

export function Formula({
  tex,
  display,
  proseAfter,
  flow = false,
}: {
  tex: string;
  display: boolean;
  proseAfter?: boolean;
  flow?: boolean;
}) {
  const render = useContext(FormulaDisplay);
  const guided = display && flow && render?.(tex, proseAfter);

  if (guided) {
    return guided;
  }

  const html = katex.renderToString(tex, {
    displayMode: display,
    macros: productDots(tex) ? { "\\cdots": "\\ldots" } : undefined,
    throwOnError: false,
    trust: false,
    strict: "ignore",
    maxExpand: 400,
    maxSize: 15,
  });

  if (display && /^\s*\\begin\{(?:cases|[bpvBV]?matrix|array)\}/u.test(tex)) {
    return <FittedFormula key={tex} html={html} after={proseAfter} />;
  }

  return (
    <span
      className={display ? "formula displayed" : "formula"}
      data-prose-after={proseAfter || undefined}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function FittedFormula({ html, after }: { html: string; after?: boolean }) {
  const ref = useFormulaFit();

  return (
    <span
      ref={ref}
      className="formula displayed fittedFormula"
      data-prose-after={after || undefined}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
