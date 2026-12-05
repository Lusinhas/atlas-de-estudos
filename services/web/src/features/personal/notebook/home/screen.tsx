import { useEffect, useState } from "react";
import { Button, Page } from "../../../../ui/styles";
import { type Entry, notebookEntries, subscribe } from "../../state";
import { NotebookEntry } from "./entry";
import { AddNote } from "./notes";

const description = "Reúna suas anotações, respostas, rascunhos e leituras concluídas.";

export function Notebook() {
  const [entries, setEntries] = useState<Entry[]>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const update = () =>
      void notebookEntries().then(
        (result) => {
          if (active) {
            setEntries(
              result.filter(
                (item) =>
                  item.collection !== "setting" ||
                  item.recordId.startsWith("conflict:"),
              ),
            );
            setFailed(false);
          }
        },
        () => active && setFailed(true),
      );
    update();
    const unsubscribe = subscribe(update);

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return (
    <Page title="Meu caderno" description={description}>
      <div className="actions atlas-notebook-tools">
        <Button href="/caderno/revisao" variant="secondary">
          Revisão espaçada
        </Button>
        <Button href="/caderno/sem-rede" variant="secondary">
          Estudar sem rede
        </Button>
        <Button href="/caderno/erros" variant="secondary">
          Caderno de erros
        </Button>
      </div>
      <section aria-labelledby="notebook-entries">
        <div className="atlas-section-line">
          <h2 id="notebook-entries">Seus registros</h2>
          <Button href="/sincronizar" variant="secondary">
            Sincronizar aparelhos
          </Button>
        </div>
        {failed && (
          <p role="alert">Não foi possível abrir o caderno neste navegador.</p>
        )}
        {!entries && !failed && <p role="status">Abrindo o caderno neste aparelho…</p>}
        {entries?.length === 0 && (
          <article className="atlas-notebook-empty">
            <div>
              <h3>Comece seu caderno</h3>
              <p>
                Abra uma aula e salve sua primeira anotação. Suas respostas e rascunhos
                de redação também ficam reunidos aqui.
              </p>
              <div className="actions">
                <Button href="/aulas">Explorar aulas</Button>
                <Button href="/questoes" variant="secondary">
                  Praticar questões
                </Button>
              </div>
            </div>
          </article>
        )}
        {Boolean(entries?.length) && (
          <div className="atlas-notebook-list">
            {entries?.map((entry) => (
              <NotebookEntry
                key={JSON.stringify([entry.owner, entry.collection, entry.recordId])}
                entry={entry}
              />
            ))}
          </div>
        )}
        {entries && <AddNote />}
      </section>
    </Page>
  );
}
