import { Icon } from "~/ui/elements";
import type { Option } from "./fields";

export interface Facet {
  name: string;
  label: string;
  options?: Option[];
}

export interface Applied {
  label: string;
  value: string;
  href: string;
}

export function appliedFilters(url: URL, facets: Facet[]): Applied[] {
  return facets.flatMap((facet) =>
    values(url, facet.name).map((value) => ({
      label: facet.label,
      value: facet.options?.find((option) => option.value === value)?.label ?? value,
      href: without(url, facet.name, value),
    })),
  );
}

export function values(url: URL, name: string) {
  const raw = url.searchParams.getAll(name);
  const parts = name === "busca" ? raw : raw.flatMap((value) => value.split(","));

  return parts.map((value) => value.trim()).filter(Boolean);
}

function without(url: URL, name: string, value: string) {
  const target = new URL(url);
  const kept = values(url, name).filter((item) => item !== value);

  target.searchParams.delete(name);
  target.searchParams.delete("pagina");

  for (const item of kept) {
    target.searchParams.append(name, item);
  }

  return target.pathname + target.search;
}

export function Chips({ items }: { items: Applied[] }) {
  if (!items.length) {
    return null;
  }

  return (
    <ul className="pr-chips" aria-label="Filtros aplicados">
      {items.map((item) => (
        <li key={item.href}>
          <a
            className="chip"
            href={item.href}
            aria-label={`Remover filtro ${item.label}: ${item.value}`}
          >
            <span>{item.label}</span>
            <strong>{item.value}</strong>
            <Icon name="close" size={16} />
          </a>
        </li>
      ))}
    </ul>
  );
}
