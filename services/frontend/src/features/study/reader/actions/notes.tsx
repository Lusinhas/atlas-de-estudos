import { useEffect, useState } from "react";
import { getNote, saveNote } from "~/features/notebook/local";
import { Panel } from "~/features/study/reader/materials";
import { Icon } from "~/ui/elements";

interface Props {
  id: string;
  title: string;
  url: string;
  exercise?: boolean;
}

export function Notes({ id, title, url, exercise }: Props) {
  const kind = exercise ? "exercise" : "lesson";
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    getNote(kind, id)
      .then((v) => {
        if (active) {
          setDraft(v);
        }
      })
      .catch(() => setMessage("Não foi possível abrir este registro."));

    return () => {
      active = false;
    };
  }, [id, kind]);
  async function save() {
    try {
      await saveNote(kind, id, draft, title, url);
      setMessage(exercise ? "Resposta salva." : "Anotação salva.");
    } catch {
      setMessage("Não foi possível salvar. Tente novamente.");
    }
  }

  const form = (
    <div className="st-notes">
      <label>
        {exercise ? "Sua resposta" : "Sua anotação"}
        <textarea
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setMessage("");
          }}
          placeholder={exercise ? "Escreva seu raciocínio." : "Escreva sua anotação."}
        />
      </label>
      <button type="button" className="st-btn" disabled={!draft.trim()} onClick={save}>
        <Icon name="note" size={14} />
        {exercise ? "Salvar resposta" : "Salvar anotação"}
      </button>
      <span role="status">{message}</span>
    </div>
  );

  return exercise ? (
    form
  ) : (
    <Panel title="Minhas anotações" icon="note">
      {form}
    </Panel>
  );
}
