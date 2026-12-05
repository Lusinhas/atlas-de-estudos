import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Page, Section } from "../../../../ui/styles";
import { type Entry, notebookEntries, subscribe } from "../../state";
import { ErrorCause } from "../classification";
import { causes, classified } from "../mistakes";
import { RelatedQuestion } from "./related";

export function ErrorNotebook() {
  const [entries, setEntries] = useState<Entry[]>();
  const [failure, setFailure] = useState(false);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      void notebookEntries().then(
        (next) => {
          if (active) {
            setEntries(next);
          }
        },
        () => {
          if (active) {
            setFailure(true);
          }
        },
      );
    };
    refresh();
    const stop = subscribe(refresh);
    return () => {
      active = false;
      stop();
    };
  }, []);

  const mistakes = classified(entries ?? []);

  return (
    <Page
      title="Caderno de erros"
      description="Identifique onde você se confundiu e escolha o que praticar."
      back={{ href: "/caderno", label: "Meu caderno" }}
    >
      {failure && <p role="alert">Não foi possível abrir os registros.</p>}
      {!entries && !failure && <p role="status">Abrindo o caderno…</p>}
      {entries && !mistakes.length && (
        <p className="panel">
          Ao errar uma questão, escolha um motivo no resultado para registrar aqui.
        </p>
      )}
      {mistakes.length > 0 && (
        <>
          <Section title="Causas dos erros">
            <dl className="atlas-cause-summary">
              {Object.entries(causes).map(([value, label]) => (
                <div className="panel" key={value}>
                  <dt>{label}</dt>
                  <dd>{mistakes.filter((entry) => entry.reason === value).length}</dd>
                </div>
              ))}
            </dl>
          </Section>
          <Section title="Questões classificadas">
            <div className="atlas-notebook-list">
              {mistakes.map((entry) => (
                <article
                  className="panel"
                  key={JSON.stringify([entry.owner, entry.id])}
                >
                  <h3>
                    {entry.href.startsWith("/questoes/") ? (
                      <Link to={entry.href}>{entry.title}</Link>
                    ) : (
                      entry.title
                    )}
                  </h3>
                  {entry.subject && <p>{entry.subject}</p>}
                  <ErrorCause {...entry} expectedOwner={entry.owner} />
                  <RelatedQuestion entry={entry} />
                </article>
              ))}
            </div>
          </Section>
        </>
      )}
    </Page>
  );
}
