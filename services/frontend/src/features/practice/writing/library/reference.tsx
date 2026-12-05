import { ChevronDown } from "lucide-react";
import { Outside } from "~/features/practice/ui";
import type { Reference } from "~/features/practice/writing/reader";

export function ReferenceCard({ item, open }: { item: Reference; open?: boolean }) {
  if (open) {
    return (
      <section className="pr-card pr-pad">
        <h1>{item.name}</h1>
        <p>{item.author}</p>
        <Content item={item} />
      </section>
    );
  }

  return (
    <details className="pr-card pr-reference">
      <summary>
        <div>
          <small>{item.author}</small>
          <strong>{item.name}</strong>
        </div>
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      <div className="pr-pad">
        <Content item={item} />
      </div>
    </details>
  );
}

function Content({ item }: { item: Reference }) {
  const source =
    item.sourceUrl && URL.canParse(item.sourceUrl) ? new URL(item.sourceUrl) : null;
  const uses = item.uses ?? [];
  const heading =
    uses.length === 2 ? "Dois usos na dissertação" : "Usos na dissertação";

  return (
    <article aria-label={item.name} className="pr-reference-body">
      <p>{item.idea}</p>
      {uses.length > 0 && (
        <section className="pr-examples">
          <h3>{heading}</h3>
          <ul>
            {uses.map((use) => (
              <li key={use.trecho ?? use.tema}>
                <small>{use.eixo}</small>
                <h4>{use.tema}</h4>
                <p>{use.trecho}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <footer>
        {item.limits && (
          <>
            <h3>Alcance da referência</h3>
            <p>{item.limits}</p>
          </>
        )}
        {source && /^https?:$/.test(source.protocol) && (
          <div className="pr-actions">
            <small>{source.hostname}</small>
            <Outside href={source.href} label="Consultar fonte (abre em nova aba)">
              Consultar fonte
            </Outside>
          </div>
        )}
      </footer>
    </article>
  );
}
