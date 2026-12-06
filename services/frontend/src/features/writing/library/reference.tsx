import type { Reference } from "~/features/writing/reader";
import { AtlasIcon } from "~/ui/elements";
import { Banner, Outside, SectionTitle } from "~/ui/practice";

export function ReferenceCard({ item, open }: { item: Reference; open?: boolean }) {
  if (open) {
    return (
      <div className="pr-reference-sheet">
        <Banner
          compact
          title={item.name}
          description={item.author}
          art="references.png"
        />
        <Content item={item} standalone />
      </div>
    );
  }

  return (
    <details className="pr-card pr-reference disclosure">
      <summary>
        <div>
          {item.author && <small>{item.author}</small>}
          <strong>{item.name}</strong>
        </div>
        <AtlasIcon name="down" size={16} />
      </summary>
      <div className="disclosure-content">
        <div className="pr-pad">
          <Content item={item} />
        </div>
      </div>
    </details>
  );
}

function Content({
  item,
  standalone = false,
}: {
  item: Reference;
  standalone?: boolean;
}) {
  const source =
    item.sourceUrl && URL.canParse(item.sourceUrl) ? new URL(item.sourceUrl) : null;
  const uses = item.uses ?? [];
  const heading =
    uses.length === 2 ? "Dois usos na dissertação" : "Usos na dissertação";

  return (
    <article aria-label={item.name} className="pr-reference-body">
      {item.idea &&
        (standalone ? (
          <section>
            <SectionTitle>Ideia central</SectionTitle>
            <p className="pr-card pr-reference-idea">{item.idea}</p>
          </section>
        ) : (
          <p>{item.idea}</p>
        ))}
      {uses.length > 0 && (
        <section className="pr-examples">
          {standalone ? <SectionTitle>{heading}</SectionTitle> : <h3>{heading}</h3>}
          <ul>
            {uses.map((use) => (
              <li key={use.trecho ?? use.tema}>
                <small>{use.eixo}</small>
                {standalone ? <h3>{use.tema}</h3> : <h4>{use.tema}</h4>}
                <p>{use.trecho}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {(item.limits || (source && /^https?:$/.test(source.protocol))) && (
        <footer>
          {item.limits && (
            <div className="pr-reference-limits">
              {standalone ? (
                <h2>Alcance da referência</h2>
              ) : (
                <h3>Alcance da referência</h3>
              )}
              <p>{item.limits}</p>
            </div>
          )}
          {source && /^https?:$/.test(source.protocol) && (
            <div className="pr-actions pr-reference-source">
              <small>
                {!standalone && <AtlasIcon name="exam" size={16} />}
                {standalone ? source.hostname : source.hostname.replace(/^www\./, "")}
              </small>
              <Outside href={source.href} label="Consultar fonte (abre em nova aba)">
                Consultar fonte
                {!standalone && <AtlasIcon name="arrow" size={16} />}
              </Outside>
            </div>
          )}
        </footer>
      )}
    </article>
  );
}
