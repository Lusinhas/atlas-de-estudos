import type { EditorState, Row } from "~/features/editor/session";
import { ButtonLink } from "~/ui/elements";

export function titleOf(item: Row) {
  return String(
    item.title ||
      item.name ||
      item.key ||
      (item.number ? `Questão ${item.number}` : item.id),
  );
}

export function Catalog({ state }: { state: EditorState }) {
  const path = `/admin/${state.section}`;
  const page = state.page ?? 1;
  const term = state.term ?? "";
  function next(value: number) {
    return `${path}?${new URLSearchParams({ busca: term, pagina: String(value) })}`;
  }

  return (
    <section className="editor-list">
      <h2>
        {state.section === "arquivos"
          ? "Arquivos do acervo"
          : `${state.total ?? 0} registros`}
      </h2>
      {state.items?.length ? (
        state.items.map((item) => {
          const href = `${path}/${encodeURIComponent(String(item.id))}`;
          const transcription = (
            item.metadata as { transcription?: { status?: string } }
          )?.transcription;

          return (
            <article key={href} className="panel">
              <h3>{titleOf(item)}</h3>
              {transcription && (
                <p>
                  Transcrição:{" "}
                  {transcription.status === "verified" ? "Verificada" : "Pendente"}
                </p>
              )}
              {state.section === "instituicoes" && (
                <p>
                  {String(item.shortName)} · {String(item.slug)}
                </p>
              )}
              <div className="actions">
                <ButtonLink href={href}>Editar registro</ButtonLink>
                {state.section === "questoes" && (
                  <ButtonLink href={`${href}/pistas`}>Editar pistas</ButtonLink>
                )}
              </div>
            </article>
          );
        })
      ) : (
        <p>Nenhum registro encontrado.</p>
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
