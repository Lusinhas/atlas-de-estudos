import type { ReactNode } from "react";

import { Icon } from "./icon";

export function FoldLabel({ closed, open }: { closed: ReactNode; open: ReactNode }) {
  return (
    <>
      <FoldIcon />
      <span className="foldLabels">
        <span className="whenClosed">{closed}</span>
        <span className="whenOpen">{open}</span>
      </span>
    </>
  );
}

export function FoldIcon() {
  return (
    <span className="foldIcon" aria-hidden="true">
      <Icon name="chevron" size={16} />
    </span>
  );
}
