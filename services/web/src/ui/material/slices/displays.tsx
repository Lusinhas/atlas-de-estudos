import { Fragment, type ReactNode, useContext } from "react";
import { FormulaDisplay } from "../content/formula";

export function useDisplays(text: string, render: (input: string) => ReactNode) {
  const display = useContext(FormulaDisplay);

  if (!display || !text.includes("\\begin{array}")) {
    return;
  }

  const parts: ReactNode[] = [];
  let start = 0;

  for (const match of text.matchAll(/\\\[([\s\S]*?)\\\]/gu)) {
    const tex = match[1];
    const guide = tex && display(tex);

    if (!guide) {
      continue;
    }

    const before = text.slice(start, match.index);
    const end = match.index + match[0].length;

    if (before.trim()) {
      parts.push(<Fragment key={`before-${start}`}>{render(before)}</Fragment>);
    }

    parts.push(<Fragment key={`guide-${end}`}>{guide}</Fragment>);
    start = end;
  }

  if (!parts.length) {
    return;
  }

  const after = text.slice(start);

  if (after.trim()) {
    parts.push(<Fragment key="end">{render(after)}</Fragment>);
  }

  return parts;
}
