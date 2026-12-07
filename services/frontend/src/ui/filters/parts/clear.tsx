import { Icon } from "~/ui/elements";

interface ClearProps {
  reset: string;
  active: boolean;
}

export function Clear({ reset, active }: ClearProps) {
  return (
    <div className="filters-clear" data-clear={active ? "active" : "empty"}>
      <a
        className="button quiet"
        href={reset}
        data-filter-link
        data-filter-reset
        data-filter-key="clear"
      >
        <Icon name="close" size={16} />
        Limpar filtros
      </a>
    </div>
  );
}
