import { type FormEvent, useState } from "react";
import { Button, Section } from "../../../ui/styles";
import { adminJson, fault, jsonBody } from "../client";

export function AddInstitution({ onSaved }: { onSaved: () => void }) {
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const [working, setWorking] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setWorking(true);
    setNotice(undefined);

    try {
      const data = new FormData(form);
      const values = Object.fromEntries(
        [...data].map(([key, value]) => [key, String(value).trim()]),
      );
      await adminJson("/institutions", jsonBody("POST", values));
      form.reset();
      onSaved();
      setNotice({ text: "Instituição cadastrada." });
    } catch (error) {
      setNotice({ text: fault(error), error: true });
    } finally {
      setWorking(false);
    }
  }

  return (
    <Section title="Cadastrar instituição">
      <form className="panel atlas-admin-form" onSubmit={save}>
        <label className="field">
          Nome da instituição
          <input name="name" required />
        </label>
        <label className="field">
          Sigla
          <input name="shortName" required />
        </label>
        <label className="field">
          Identificador de URL
          <input
            name="slug"
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            placeholder="exemplo-instituicao"
            required
          />
        </label>
        {notice && <p role={notice.error ? "alert" : "status"}>{notice.text}</p>}
        <div>
          <Button type="submit" disabled={working}>
            {working ? "Cadastrando…" : "Cadastrar instituição"}
          </Button>
        </div>
      </form>
    </Section>
  );
}
