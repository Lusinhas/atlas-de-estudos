import type { Label } from "~/features/practice/transport";
import { clearState } from "~/ui/catalog/query";
import { AtlasIcon } from "~/ui/elements";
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
    <form
      className="window-body wr-filters"
      action={tab.path}
      data-catalog-filter
      data-filters
      data-wide={wide || undefined}
    >
      <Field
        label="Pesquisar"
        name="busca"
        placeholder={tab.search}
        initial={query.get("busca")?.trim()}
      />
      {wide && <Institution boards={boards} initial={query.get("instituicoes")} />}
      {wide && (
        <Field
          label="Ano"
          name="anos"
          placeholder="Todos os anos"
          initial={query.get("anos")}
        />
      )}
      <div className="actions wr-actions">
        <button type="submit" className="button primary">
          <AtlasIcon name="search" size={16} />
          {tab.action}
        </button>
        <a
          href={tab.path}
          className="button quiet"
          data-clear={clearState(query, names)}
        >
          <AtlasIcon name="close" size={16} />
          Limpar filtros
        </a>
      </div>
    </form>
  );
}

interface FieldProps {
  label: string;
  name: string;
  placeholder: string;
  initial?: string | null;
}

function Field({ label, name, placeholder, initial }: FieldProps) {
  return (
    <label className="wr-field">
      <span className="label">{label}</span>
      <input
        type={name === "busca" ? "search" : "text"}
        name={name}
        placeholder={placeholder}
        defaultValue={initial ?? ""}
      />
    </label>
  );
}

function Institution({ boards, initial }: { boards: Label[]; initial: string | null }) {
  const known = boards.some((board) => board.slug === initial);

  return (
    <label className="wr-field">
      <span className="label">Instituição</span>
      <select name="instituicoes" defaultValue={initial ?? ""}>
        <option value="">Todas as instituições</option>
        {initial && !known && <option value={initial}>{initial}</option>}
        {boards.map((board) => (
          <option value={board.slug ?? ""} key={board.slug}>
            {board.shortName ?? ""}
          </option>
        ))}
      </select>
    </label>
  );
}
