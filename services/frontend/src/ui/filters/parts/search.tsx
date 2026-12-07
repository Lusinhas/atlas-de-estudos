import { Icon } from "~/ui/elements";

interface SearchProps {
  placeholder: string;
  query: string;
  label?: string;
}

export function Search({ placeholder, query, label }: SearchProps) {
  return (
    <label className="filters-search">
      <span className="visually-hidden">{label ?? "Pesquisar"}</span>
      <Icon name="search" size={16} />
      <input
        type="search"
        name="busca"
        placeholder={placeholder}
        defaultValue={query}
        enterKeyHint="search"
        data-filter-key="search"
      />
    </label>
  );
}
