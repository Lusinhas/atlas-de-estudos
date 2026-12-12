import type { ReactNode } from "react";
import { Line } from "./row";

interface HeadProps {
  title: ReactNode;
  meta?: ReactNode[];
}

export function BoxHead({ title, meta = [] }: HeadProps) {
  return (
    <header className="sheet-head">
      <h2>{title}</h2>
      <Line items={meta} />
    </header>
  );
}
