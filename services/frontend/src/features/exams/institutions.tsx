import type { Institution } from "~/features/practice/transport";
import { clearInstitutions, selectedInstitutions } from "~/ui/catalog/query";
import { AtlasIcon } from "~/ui/elements";

export function Institutions({ url, items }: { url: URL; items: Institution[] }) {
  const selected = selectedInstitutions(url);
  const cleared = clearInstitutions(url);

  return (
    <fieldset className="pr-institution-group">
      <legend className="label">Filtrar por instituição</legend>
      {items.length ? (
        <div className="pr-institution-options">
          <a
            href={cleared.pathname + cleared.search}
            data-all-institutions
            aria-current={selected.size ? undefined : "true"}
          >
            Todas
          </a>
          {items.map((item) => (
            <label key={item.slug}>
              <input
                type="checkbox"
                name="instituicoes"
                value={item.slug}
                defaultChecked={selected.has(item.slug)}
              />
              <span className="pr-institution-mark" aria-hidden="true">
                <AtlasIcon name="check" size={12} />
              </span>
              {item.shortName || item.slug}
            </label>
          ))}
        </div>
      ) : (
        <span className="muted">Nenhuma instituição no acervo</span>
      )}
    </fieldset>
  );
}
