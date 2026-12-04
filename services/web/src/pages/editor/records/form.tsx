import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router";

import { ClientForm } from "@/data/browser";
import { Button, ConfirmAction, OperationNotice, Panel, Section } from "@/ui";

import { type DeskItem, deskPath, fault, mutate, type SectionName } from "../resources";
import { Inputs } from "./inputs";
import { formPayload } from "./payload";

export function RecordForm({
  section,
  data,
  id,
}: {
  section: SectionName;
  data: DeskItem;
  id: string;
}) {
  const fresh = id === "novo";
  const name =
    [data.title, data.name, data.booklet].find(
      (value) => typeof value === "string" && value.trim(),
    ) ?? id;
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const endpoint = `/${section}${fresh ? "" : `/${encodeURIComponent(id)}`}`;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const source = new FormData(event.currentTarget);
    setBusy(true);

    try {
      const body = formPayload(section, source, data);
      await mutate(endpoint, fresh ? "POST" : "PATCH", body);
      await navigate(deskPath(section));
    } catch (error) {
      setMessage(fault(error));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);

    try {
      await mutate(endpoint, "DELETE");
      await navigate(deskPath(section));
    } catch (error) {
      setMessage(fault(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Section title={fresh ? "Criar registro" : "Editar registro"}>
      <Panel>
        {!fresh && (
          <label className="field deskIdentity">
            Identificador do registro
            <input
              readOnly
              value={id}
              onFocus={(event) => event.currentTarget.select()}
            />
          </label>
        )}
        <ClientForm onSubmit={submit} className="stack">
          <Inputs section={section} data={data} />
          <div className="actions">
            <Button disabled={busy} type="submit">
              Salvar registro
            </Button>
            <Button variant="light" to={deskPath(section)}>
              Cancelar
            </Button>
            {!fresh && (
              <ConfirmAction
                action="Excluir registro"
                title="Excluir registro do acervo?"
                description={`“${name}” será excluído do acervo.`}
                disabled={busy}
                onConfirm={remove}
              />
            )}
          </div>
        </ClientForm>
        <OperationNotice message={message} />
      </Panel>
    </Section>
  );
}
