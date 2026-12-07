import type { ReactNode } from "react";
import { External, sourceAddress } from "~/features/writing/layout";
import type { Reference } from "~/features/writing/reader";
import { AtlasIcon } from "~/ui/elements";
import { Meta } from "~/ui/practice";

type Variant = { standalone: boolean };

export function Content({
  item,
  standalone = false,
}: Partial<Variant> & { item: Reference }) {
  const uses = (item.uses ?? []).filter((use) => use.tema || use.trecho);

  return (
    <article aria-label={item.name} className="wr-ref-body">
      {item.idea && !standalone && <p className="wr-idea">{item.idea}</p>}
      {uses.length > 0 ? (
        <section className="wr-uses">
          <Heading standalone={standalone}>
            {uses.length === 2 ? "Dois usos na dissertação" : "Usos na dissertação"}
          </Heading>
          <ul className="grid">
            {uses.map((use) => (
              <Use key={use.trecho ?? use.tema} use={use} standalone={standalone} />
            ))}
          </ul>
        </section>
      ) : (
        standalone && (
          <p className="notice" role="status">
            <AtlasIcon name="info" size={16} />
            Este repertório ainda não registra usos na dissertação.
          </p>
        )
      )}
      {item.limits && (
        <section>
          <Heading standalone={standalone}>Alcance da referência</Heading>
          <p className="notice">{item.limits}</p>
        </section>
      )}
      <Source item={item} standalone={standalone} />
    </article>
  );
}

function Heading({ standalone, children }: Variant & { children: ReactNode }) {
  return standalone ? (
    <header className="section-head">
      <h2>{children}</h2>
    </header>
  ) : (
    <h3 className="label">{children}</h3>
  );
}

function Use({ use, standalone }: Variant & { use: Reference["uses"][number] }) {
  const Theme = standalone ? "h3" : "h4";

  return (
    <li className="card">
      {use.eixo && <span className="tag area">{use.eixo}</span>}
      {use.tema && <Theme>{use.tema}</Theme>}
      {use.trecho && <p>{use.trecho}</p>}
    </li>
  );
}

function Source({ item, standalone }: Variant & { item: Reference }) {
  const source = sourceAddress(item.sourceUrl);
  const page = `/redacoes/repertorios/${encodeURIComponent(item.slug ?? item.id)}`;

  if (!source && standalone) {
    return null;
  }

  return (
    <footer className="actions wr-ref-foot">
      {source && <Meta items={["Fonte", source]} />}
      <External
        href={item.sourceUrl}
        label="Consultar fonte (abre em nova aba)"
        className="button small"
      >
        Consultar fonte
      </External>
      {!standalone && (
        <a className="button small quiet" href={page}>
          Abrir repertório
          <AtlasIcon name="arrow" size={16} />
        </a>
      )}
    </footer>
  );
}
