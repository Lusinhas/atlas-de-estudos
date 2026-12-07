import type { Label } from "~/features/practice/transport";
import { clearState } from "~/ui/catalog/query";
import { Field, FilterBar, type Option, Select } from "~/ui/practice";
import type { Section } from "./sections";

interface Props {
  url: URL;
  tab: Section;
  boards: Option[];
  wide: boolean;
}

export function Filters({ url, tab, boards, wide }: Props) {
  const query = url.searchParams;
  const names = wide ? ["busca", "instituicoes", "anos"] : ["busca"];

  return (
    <FilterBar
      id={`redacoes-${tab.count}`}
      action={tab.path}
      placeholder={tab.search}
      query={query.get("busca")?.trim()}
      submit={tab.action}
      clear={clearState(query, names)}
      fields={
        wide && (
          <>
            <Select
              label="Instituição"
              name="instituicoes"
              empty="Todas"
              initial={query.get("instituicoes")}
              options={boards}
            />
            <Field
              label="Ano"
              name="anos"
              placeholder="Todos"
              initial={query.get("anos")}
            />
          </>
        )
      }
    />
  );
}

export function boardOptions(boards: Label[]): Option[] {
  return boards.map((board) => ({
    value: board.slug ?? "",
    label: board.shortName ?? "",
  }));
}
