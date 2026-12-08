import { Icon } from "~/ui/elements";
import type { Applied } from "~/ui/filters/model";

export function Chips({ items, reset }: { items: Applied[]; reset?: string }) {
  if (!items.length && !reset) {
    return null;
  }

  return (
    <ul className="filters-chips" aria-label="Filtros aplicados">
      {items.map((item) => (
        <li key={`${item.name}:${item.raw}`}>
          <a
            className="chip"
            href={item.href}
            aria-label={`Remover filtro ${item.label}: ${item.value}`}
            data-filter-link
            data-filter-key={`chip:${item.name}:${item.raw}`}
          >
            <span>{item.label}</span>
            <strong>{item.value}</strong>
            <Icon name="close" size={16} />
          </a>
        </li>
      ))}
      {reset && (
        <li>
          <a
            className="chip filters-reset"
            href={reset}
            data-clear="active"
            data-filter-link
            data-filter-reset
            data-filter-key="chip-reset"
          >
            Limpar filtros
          </a>
        </li>
      )}
    </ul>
  );
}
