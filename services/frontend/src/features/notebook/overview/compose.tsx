import { useEffect, useRef, useState } from "react";
import { saveNote } from "~/features/notebook/local";
import type { useTask } from "~/features/notebook/shared";
import { AtlasIcon } from "~/ui/elements";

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
      className="window nb-compose"
      aria-labelledby="nb-compose-title"
      onSubmit={(event) => {
        event.preventDefault();
        void task.run(async () => {
          await saveNote("notebook", crypto.randomUUID(), text, title);
          close();
        }, "Anotação salva.");
      }}
    >
      <h3 id="nb-compose-title" className="window-title">
        <AtlasIcon name="annotation" size={14} />
        Escrever uma anotação
      </h3>
      <div className="window-body">
        <label>
          <span className="label">Título</span>
          <input
            ref={first}
            value={title}
            required
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label>
          <span className="label">Anotação</span>
          <textarea value={text} required onChange={(e) => setText(e.target.value)} />
        </label>
        <div className="actions">
          <button type="submit" className="button primary" disabled={task.busy}>
            <AtlasIcon name="save" size={16} />
            Salvar anotação
          </button>
          <button type="button" className="button quiet" onClick={close}>
            Cancelar
          </button>
        </div>
      </div>
    </form>
  );
}
