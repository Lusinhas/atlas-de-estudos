import type { ReactNode } from "react";
import { BoxHead, Fact } from "~/features/practice/layout";
import { External, sourceAddress } from "~/features/writing/layout";
import type { Reference } from "~/features/writing/reader";
import { Icon } from "~/ui/elements";

type Variant = { standalone: boolean };
type Use = Reference["uses"][number];

export function Content({
  item,
  standalone = false,
}: Partial<Variant> & { item: Reference }) {
  const uses = (item.uses ?? []).filter((use) => use.tema || use.trecho);

  return (
    <article
      aria-label={item.name}
      className="wr-ref-body"
      data-standalone={standalone || undefined}
    >
      {item.idea && !standalone && (
        <section className="wr-idea">
          <Icon name="note" size={22} />
          <h3 className="wr-ref-label">Ideia central</h3>
          <p>{item.idea}</p>
        </section>
      )}
      {uses.length > 0 ? (
        <Uses uses={uses} standalone={standalone} />
      ) : (
        standalone && (
          <p className="notice" role="status">
            <Icon name="info" size={16} />
            Este repertório ainda não registra usos na dissertação.
          </p>
        )
      )}
      {item.limits && (
        <section className={standalone ? "pr-panel wr-limits" : "wr-limits"}>
          <Heading standalone={standalone}>Alcance da referência</Heading>
          <p>{item.limits}</p>
        </section>
      )}
      {!standalone && <Source item={item} />}
    </article>
  );
}

function Uses({ uses, standalone }: Variant & { uses: Use[] }) {
  const Theme = standalone ? "h3" : "h4";

  return (
    <section className={standalone ? "pr-panel wr-uses" : "wr-uses"}>
      <Heading standalone={standalone}>
        {uses.length === 2 ? "Dois usos na dissertação" : "Usos na dissertação"}
      </Heading>
      <ul>
        {uses.map((use) => (
          <li key={use.trecho ?? use.tema}>
            {use.eixo && <span className="tag">{use.eixo}</span>}
            {use.tema && <Theme>{use.tema}</Theme>}
            {use.trecho && <p>{use.trecho}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Heading({ standalone, children }: Variant & { children: ReactNode }) {
  return standalone ? (
    <BoxHead title={children} />
  ) : (
    <h3 className="wr-ref-label">{children}</h3>
  );
}

function Source({ item }: { item: Reference }) {
  const source = sourceAddress(item.sourceUrl);
  const page = `/redacoes/repertorios/${encodeURIComponent(item.slug ?? item.id)}`;

  return (
    <footer className="wr-origin">
      {source && <Fact label="Fonte">{source}</Fact>}
      <External href={item.sourceUrl} label="Consultar fonte (abre em nova aba)">
        Consultar fonte
      </External>
      <a className="button wr-open" href={page}>
        Abrir repertório
        <Icon name="arrow" size={16} />
      </a>
    </footer>
  );
}
