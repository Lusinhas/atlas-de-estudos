import { type FormEvent, useState } from "react";
import { Button, Section } from "../../../ui/styles";
import { adminFetch, fault } from "../client";

export function Upload({ onSaved }: { onSaved: () => void }) {
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setWorking(true);
    setMessage(undefined);
    try {
      await adminFetch("/assets", { method: "POST", body: new FormData(form) });
      form.reset();
      onSaved();
      setMessage({ text: "Arquivo enviado." });
    } catch (error) {
      setMessage({ text: fault(error), error: true });
    } finally {
      setWorking(false);
    }
  }

  return (
    <Section title="Enviar arquivo">
      <form className="panel atlas-admin-form" onSubmit={upload}>
        <label className="field">
          Chave no acervo
          <input
            name="key"
            placeholder="media/ilustracao.webp"
            required
            maxLength={240}
          />
        </label>
        <label className="field">
          Arquivo
          <input name="file" type="file" required />
        </label>
        {message && <p role={message.error ? "alert" : "status"}>{message.text}</p>}
        <div>
          <Button type="submit" disabled={working}>
            {working ? "Enviando…" : "Enviar arquivo"}
          </Button>
        </div>
      </form>
    </Section>
  );
}
