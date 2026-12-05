import { useState } from "react";
import { entries, saveNote } from "~/features/notebook/local";
import { Notice, useLoad, useTask } from "~/features/notebook/screens/shared";
import { ButtonLink, Icon } from "~/ui/elements";
import { Records } from "./list";

export function Book({ manual }: { manual: boolean }) {
  const { value, error } = useLoad(entries, []);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const task = useTask();
  const records = value
    .filter(
      (row) =>
        !row.deletedAt && row.collection !== "setting" && (!manual || row.value.review),
    )
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return (
    <>
      <nav className="actions nb-tools" aria-label="Ferramentas do caderno">
        <ButtonLink href="/caderno/revisao">
          <Icon name="history" size={16} />
          Revisão espaçada
        </ButtonLink>
        <ButtonLink href="/caderno/sem-rede">
          <Icon name="download" size={16} />
          Estudar sem rede
        </ButtonLink>
        <ButtonLink href="/caderno/erros">Caderno de erros</ButtonLink>
      </nav>
      <section>
        <div className="nb-section">
          <h2>{manual ? "Fila manual de revisão" : "Seus registros"}</h2>
          <ButtonLink href="/sincronizar">
            <Icon name="devices" size={18} />
            Sincronizar aparelhos
          </ButtonLink>
        </div>
        <Notice text={error} />
        <Records rows={records} />
      </section>
      <details className="nb-fold">
        <summary>Escrever uma anotação</summary>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void task.run(async () => {
              await saveNote("notebook", crypto.randomUUID(), text, title);
              setText("");
              setTitle("");
            }, "Anotação salva.");
          }}
        >
          <label>
            Título
            <input value={title} required onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label>
            Anotação
            <textarea value={text} required onChange={(e) => setText(e.target.value)} />
          </label>
          <button type="submit" className="button primary" disabled={task.busy}>
            Salvar anotação
          </button>
          <Notice text={task.message} />
        </form>
      </details>
    </>
  );
}
