import type { Institution } from "~/features/practice/transport";
import { clearInstitutions, selectedInstitutions } from "~/ui/catalog/query";
import { AtlasIcon, Icon } from "~/ui/elements";
import { formatCount } from "~/ui/practice";

export function Institutions({ url, items }: { url: URL; items: Institution[] }) {
  const selected = selectedInstitutions(url);
  const cleared = clearInstitutions(url);

  return (
    <fieldset className="pr-institution-group">
      <legend>Filtrar por instituição</legend>
      <div className="pr-institution-shelf">
        <header className="pr-institution-intro">
          <span className="pr-institution-glyph">
            <AtlasIcon name="exam" size={20} />
          </span>
          <div>
            <h2>Escolha uma instituição</h2>
            <p>
              {items.length
                ? `${formatCount(items.length)} ${items.length === 1 ? "banca" : "bancas"} no acervo`
                : "Nenhuma instituição no acervo"}
            </p>
            {items.length > 0 && (
              <a
                href={cleared.pathname + cleared.search}
                data-all-institutions
                aria-current={selected.size ? undefined : "true"}
              >
                Todas
              </a>
            )}
          </div>
        </header>
        {items.length > 0 && (
          <div className="pr-institution-options">
            {items.map((item) => (
              <label key={item.slug}>
                <input
                  type="checkbox"
                  name="instituicoes"
                  value={item.slug}
                  defaultChecked={selected.has(item.slug)}
                />
                <span>{item.shortName || item.slug}</span>
                <span className="pr-institution-mark" aria-hidden="true">
                  <Icon name="check" size={12} />
                </span>
              </label>
            ))}
          </div>
        )}
      </div>
    </fieldset>
  );
}
