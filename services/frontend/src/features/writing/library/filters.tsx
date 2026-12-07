import type { Label } from "~/features/practice/transport";
import { clearState } from "~/ui/catalog/query";
import { Field, Select } from "~/ui/practice";
import type { Section } from "./sections";

interface Props {
  url: URL;
  tab: Section;
  boards: Label[];
  wide: boolean;
}

export function Filters({ url, tab, boards, wide }: Props) {
  const query = url.searchParams;
  const names = wide ? ["busca", "instituicoes", "anos"] : ["busca"];

  return (
    <form className="pr-fields" action={tab.path} data-catalog-filter data-filters>
      <Field
        label="Pesquisar"
        name="busca"
        placeholder={tab.search}
        initial={query.get("busca")?.trim()}
      />
      {wide && <Boards boards={boards} initial={query.get("instituicoes")} />}
      {wide && (
        <Field
          label="Ano"
          name="anos"
          placeholder="Todos os anos"
          initial={query.get("anos")}
        />
      )}
      <div className="pr-actions">
        <button type="submit" className="button primary">
          {tab.action}
        </button>
        <a
          href={tab.path}
          className="button quiet"
          data-clear={clearState(query, names)}
        >
          Limpar filtros
        </a>
      </div>
    </form>
  );
}

function Boards({ boards, initial }: { boards: Label[]; initial: string | null }) {
  const options = boards.map((board) => ({
    value: board.slug ?? "",
    label: board.shortName ?? "",
  }));

  return (
    <Select
      label="Instituição"
      name="instituicoes"
      empty="Todas as instituições"
      initial={initial}
      options={options}
    />
  );
}
