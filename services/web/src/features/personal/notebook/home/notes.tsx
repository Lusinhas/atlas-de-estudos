import { type FormEvent, useState } from "react";
import { Button } from "../../../../ui/styles";
import { savePrivate } from "../../state";

export function AddNote() {
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const [working, setWorking] = useState(false);

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const title = String(fields.get("title") ?? "").trim();
    const text = String(fields.get("text") ?? "").trim();

    if (!title || !text) {
      return;
    }
    setWorking(true);

    try {
      await savePrivate("note", crypto.randomUUID(), { title, text });
      form.reset();
      setNotice({ text: "Anotação salva." });
    } catch {
      setNotice({ text: "Não foi possível gravar a anotação.", error: true });
    } finally {
      setWorking(false);
    }
  }

  return (
    <details className="panel atlas-add-note">
      <summary>Escrever uma anotação</summary>
      <form className="atlas-personal-form" onSubmit={add}>
        <label className="field">
          Título
          <input name="title" required maxLength={150} />
        </label>
        <label className="field">
          Anotação
          <textarea name="text" required rows={4} maxLength={24000} />
        </label>
        <div>
          <Button type="submit" disabled={working}>
            {working ? "Salvando…" : "Salvar anotação"}
          </Button>
        </div>
        {notice && <p role={notice.error ? "alert" : "status"}>{notice.text}</p>}
      </form>
    </details>
  );
}
