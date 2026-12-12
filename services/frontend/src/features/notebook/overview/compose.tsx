import { useEffect, useRef, useState } from "react";
import type { useTask } from "~/features/notebook/shared";
import { saveNote } from "~/features/sync/local";
import { Icon } from "~/ui/elements";

type Props = { task: ReturnType<typeof useTask>; close: () => void };

export function Compose({ task, close }: Props) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const first = useRef<HTMLInputElement>(null);

  useEffect(() => {
    first.current?.focus({ preventScroll: true });
  }, []);

  return (
    <form
      className="nb-compose"
      aria-labelledby="nb-compose-title"
      onSubmit={(event) => {
        event.preventDefault();
        void task.run(async () => {
          await saveNote("notebook", crypto.randomUUID(), text, title);
          close();
        }, "Anotação salva.");
      }}
    >
      <h3 id="nb-compose-title">Nova anotação</h3>
      <label className="nb-field">
        <span className="label">Título</span>
        <input
          ref={first}
          value={title}
          required
          maxLength={160}
          onChange={(e) => setTitle(e.target.value)}
        />
      </label>
      <label className="nb-field">
        <span className="label">Anotação</span>
        <textarea
          className="ruled-paper"
          rows={5}
          value={text}
          required
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <div className="actions">
        <button type="submit" className="button primary" disabled={task.busy}>
          <Icon name="save" size={16} />
          Salvar anotação
        </button>
        <button type="button" className="button quiet" onClick={close}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
