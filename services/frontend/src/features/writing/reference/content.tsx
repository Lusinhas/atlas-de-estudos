import type { ReactNode } from "react";
import { Line } from "~/features/practice/layout";
import { External, sourceAddress } from "~/features/writing/layout";
import type { Reference } from "~/features/writing/reader";
import { AtlasIcon } from "~/ui/elements";
import { SectionTitle } from "~/ui/practice";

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
      {item.idea && !standalone && <p className="wr-idea">{item.idea}</p>}
      {uses.length > 0 ? (
        <Uses uses={uses} standalone={standalone} />
      ) : (
        standalone && (
          <p className="notice" role="status">
            <AtlasIcon name="info" size={16} />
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
            {use.eixo && <span className="tag area">{use.eixo}</span>}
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
    <SectionTitle>{children}</SectionTitle>
  ) : (
    <h3 className="wr-ref-label">{children}</h3>
  );
}

function Source({ item }: { item: Reference }) {
  const source = sourceAddress(item.sourceUrl);
  const page = `/redacoes/repertorios/${encodeURIComponent(item.slug ?? item.id)}`;

  return (
    <footer className="wr-origin">
      {source && <Line items={["Fonte", source]} />}
      <External
        href={item.sourceUrl}
        label="Consultar fonte (abre em nova aba)"
        className="button small"
      >
        Consultar fonte
      </External>
      <a className="button small quiet" href={page}>
        Abrir repertório
        <AtlasIcon name="arrow" size={16} />
      </a>
    </footer>
  );
}
