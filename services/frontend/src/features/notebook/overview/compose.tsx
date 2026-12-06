import { useState } from "react";
import { saveNote } from "~/features/notebook/local";
import { useTask } from "~/features/notebook/shared";
import { Toast } from "~/ui/elements";

export function Compose() {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const task = useTask();

  return (
    <section className="panel" aria-label="Escrever uma anotação">
      <h3>Escrever uma anotação</h3>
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
        <Toast {...task.notice} />
      </form>
    </section>
  );
}
