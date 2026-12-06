import type { ReactNode } from "react";
import { recordDisplay } from "~/features/editor/fields/display";
import { type EditorState, resources } from "~/features/editor/session";
import { ButtonLink } from "~/ui/elements";
import { DrawIcon } from "~/ui/elements/symbols";

export function Catalog({
  state,
  children,
}: {
  state: EditorState;
  children?: ReactNode;
}) {
  const path = `/admin/${state.section}`;
  const page = state.page ?? 1;
  const term = state.term ?? "";
  function next(value: number) {
    return `${path}?${new URLSearchParams({ busca: term, pagina: String(value) })}`;
  }

  const institution = state.section === "instituicoes";
  const searchable = !["arquivos", "instituicoes"].includes(state.section);
  const total = state.total ?? 0;
  const count = `${total} ${total === 1 ? "registro" : "registros"}`;
  return (
    <section className="editor-list editor-records">
      <h2>
        {state.section === "arquivos"
          ? "Arquivos do acervo"
          : searchable
            ? "Registros do acervo"
            : "Instituições cadastradas"}
      </h2>
      {children}
      {searchable && (
        <form method="get" action={path} className="editor-search">
          <label>
            Procurar registro
            <input
              name="busca"
              type="search"
              placeholder="Pesquisar por título ou identificador"
              defaultValue={term}
            />
          </label>
          <button type="submit" className="button primary">
            Pesquisar registros
          </button>
          <ButtonLink href={`${path}/novo`}>Criar registro</ButtonLink>
        </form>
      )}
      {state.items?.length ? (
        <ul
          className={institution ? "editor-ledger" : "editor-rows"}
          aria-label={searchable ? "Registros editoriais" : resources[state.section][1]}
        >
          {state.items.map((item) => {
            const href = `${path}/${encodeURIComponent(String(item.id))}`;
            const display = recordDisplay(state.section, item);
            const details = [...new Set(display.meta)].filter(
              (value) => value && value !== display.title,
            );

            return institution ? (
              <li key={href}>
                <strong>
                  <a href={href}>{String(item.shortName || item.name)}</a>
                </strong>
                {item.shortName && item.shortName !== item.name ? (
                  <span>{String(item.name)}</span>
                ) : null}
              </li>
            ) : (
              <li key={href}>
                <a className="editor-row" href={href}>
                  <div className="editor-row-copy">
                    {!!details.length && (
                      <small className="editor-row-facts">
                        {details.map((detail) => (
                          <span key={detail}>{detail}</span>
                        ))}
                      </small>
                    )}
                    <h3>{display.title}</h3>
                    {display.summary && <p>{display.summary}</p>}
                  </div>
                  <span className="editor-row-action">
                    Editar registro
                    <DrawIcon stroke="M4 12h15 m-6-6 6 6-6 6" size={16} weight={1.65} />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      ) : (
        <p>
          {institution
            ? "Nenhuma instituição cadastrada."
            : "Nenhum registro encontrado."}
        </p>
      )}
      {!institution && (
        <p className="editor-count" role="status">
          {count}
        </p>
      )}
      <div className="actions">
        {page > 1 && <ButtonLink href={next(page - 1)}>Anterior</ButtonLink>}
        {(state.pageCount ?? 0) > page && (
          <ButtonLink href={next(page + 1)}>Próxima</ButtonLink>
        )}
      </div>
    </section>
  );
}
