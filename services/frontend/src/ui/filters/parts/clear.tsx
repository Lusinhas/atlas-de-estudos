import { Icon } from "~/ui/elements";

export type ClearState = "active" | "empty" | "repeated";

interface ClearProps {
  reset: string;
  state: ClearState;
}

export function Clear({ reset, state }: ClearProps) {
  return (
    <a
      className="button quiet filters-clear"
      href={reset}
      data-clear={state}
      data-filter-link
      data-filter-reset
      data-filter-key="clear"
    >
      <Icon name="close" size={16} />
      Limpar filtros
    </a>
  );
}
