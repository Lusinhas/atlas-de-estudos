import { Icon } from "~/ui/elements";

interface ClearProps {
  reset: string;
  active: boolean;
}

export function Clear({ reset, active }: ClearProps) {
  return (
    <a
      className="button quiet filters-clear"
      href={reset}
      data-clear={active ? "active" : "empty"}
      data-filter-link
      data-filter-reset
      data-filter-key="clear"
    >
      <Icon name="close" size={16} />
      Limpar filtros
    </a>
  );
}
