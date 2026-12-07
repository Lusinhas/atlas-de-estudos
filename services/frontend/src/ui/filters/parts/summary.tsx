import type { ReactNode } from "react";
import { Icon } from "~/ui/elements";

interface SummaryProps {
  total?: ReactNode;
  reset: string;
  active: boolean;
}

export function Summary({ total, reset, active }: SummaryProps) {
  return (
    <p className="filters-summary">
      {total && <span className="filters-total">{total}</span>}
      <a
        className="button quiet small"
        href={reset}
        data-clear={active ? "active" : "empty"}
        data-filter-link
        data-filter-key="clear"
      >
        <Icon name="close" size={16} />
        Limpar filtros
      </a>
    </p>
  );
}
