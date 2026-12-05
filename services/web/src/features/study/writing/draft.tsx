import { type FormEvent, useState } from "react";
import { Button } from "../../../ui/styles";
import { text, useSaved } from "../data";

export function Draft({
  id,
  title,
  href,
}: {
  id: string;
  title: string;
  href: string;
}) {
  const saved = useSaved("essay", id);
  const [draft, setDraft] = useState<string>();
  const [busy, wait] = useState(false);
  const [notice, show] = useState("");
  const current = saved.closed ? "" : (draft ?? text(saved.value.text));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    wait(true);
    show("");
    const success = await saved.save({
      title,
      href,
      text: current,
      updatedAt: new Date().toISOString(),
    });
    if (success) {
      show("Rascunho salvo no caderno.");
    }
    wait(false);
  }

  return (
    <form className="study-answer" onSubmit={submit}>
      <label className="study-field">
        Escreva seu rascunho
        <textarea
          value={current}
          disabled={!saved.ready || busy}
          onChange={(event) => {
            setDraft(event.target.value);
            show("");
          }}
        />
      </label>
      <div className="study-adjacent">
        <Button type="submit" disabled={!saved.ready || busy}>
          {busy ? "Salvando…" : "Salvar rascunho"}
        </Button>
      </div>
      {notice ? <p role="status">{notice}</p> : null}
      {saved.error ? <p role="alert">{saved.error}</p> : null}
    </form>
  );
}
