import type { Label } from "~/features/practice/transport";
import { clearState } from "~/ui/catalog/query";
import { AtlasIcon } from "~/ui/elements";
import { caption, Field, Select } from "~/ui/practice";

const fields = [
  ["Instituição", "instituicoes", "institutions"],
  ["Ano", "anos", "years"],
  ["Área", "areas", "areas"],
  ["Assunto", "assuntos", "subjects"],
  ["Tipo", "tipos", "kinds"],
  ["Fase", "fases", "phases"],
  ["Dificuldade", "dificuldades", "difficulties"],
];
function option(item: Label) {
  const value = String(
    item.slug ??
      item.value ??
      item.year ??
      item.area ??
      item.difficulty ??
      item.kind ??
      "",
  );

  return { value, label: item.shortName ?? item.name ?? caption(value) };
}

export function Filters({
  url,
  facets,
}: {
  url: URL;
  facets: Record<string, Label[]>;
}) {
  const get = (k: string) => url.searchParams.get(k);
  const selects = fields.map(([label, name, key]) => (
    <Select
      key={key}
      label={label}
      name={name}
      initial={get(name)}
      options={(facets[key] ?? [])
        .filter((item) => key !== "kinds" || item.kind !== "redacao")
        .map(option)}
    />
  ));

  return (
    <form
      action="/questoes"
      className="pr-form pr-filter"
      data-catalog-filter
      data-filters
    >
      <div className="pr-fields">
        <Field
          name="busca"
          label="Pesquisar"
          initial={get("busca")}
          placeholder="Assunto, palavra do enunciado ou banca"
        />
        {selects.slice(0, 2)}
      </div>
      <details
        className="disclosure"
        data-panel-colors
        open={
          fields.slice(2).some((f) => get(f[1])) ||
          !!get("ordem") ||
          !!get("comResolucao")
        }
      >
        <summary>
          <span className="pr-filter-title">
            <AtlasIcon name="adjust" size={18} />
            Mais filtros
          </span>
          <AtlasIcon name="down" size={16} />
        </summary>
        <div className="disclosure-content">
          <div className="pr-filter-grid">
            {selects.slice(2)}
            <Select
              label="Ordenação"
              name="ordem"
              initial={get("ordem")}
              options={[
                { value: "recentes", label: "Mais recentes" },
                { value: "antigas", label: "Mais antigas" },
                { value: "dificuldade", label: "Dificuldade" },
              ]}
            />
            <Select
              label="Resolução"
              name="comResolucao"
              empty="Todas as questões"
              initial={get("comResolucao")}
              options={[{ value: "true", label: "Com resolução" }]}
            />
          </div>
        </div>
      </details>
      <div className="pr-actions">
        <button type="submit" className="pr-button primary">
          Buscar questões
        </button>
        <a
          className="pr-button"
          href="/questoes"
          data-clear={clearState(url.searchParams, [
            "busca",
            "ordem",
            "comResolucao",
            ...fields.map(([, name]) => name),
          ])}
        >
          Limpar filtros
        </a>
      </div>
    </form>
  );
}
