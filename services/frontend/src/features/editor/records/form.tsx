import { ClientForm } from "@/application/data/browser";
import { Button, OperationNotice, Panel, Section } from "@/ui";

import { type DeskItem, deskPath, type SectionName } from "../access";
import { Conflict, useRecordChange } from "../change";
import { Hints, Removal, Transcription } from "../hints";
import { Inputs } from "./inputs";

export function RecordForm({
  section,
  data,
  id,
}: {
  section: SectionName;
  data: DeskItem;
  id: string;
}) {
  const editor = useRecordChange(section, id, data);
  const { fresh, busy, endpoint, message, setMessage, submit } = editor;
  const name =
    [data.title, data.name, data.booklet].find(
      (value) => typeof value === "string" && value.trim(),
    ) ?? id;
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
        <ClientForm
          onSubmit={submit}
          className="stack"
          key={String(editor.base.revision ?? "novo")}
        >
          <Inputs section={section} data={editor.base} />
          {!fresh && (section === "questions" || section === "essays") && (
            <Transcription data={editor.base} />
          )}
          <div className="actions">
            <Button disabled={busy || editor.conflict} type="submit">
              Salvar registro
            </Button>
            <Button variant="light" to={deskPath(section)}>
              Cancelar
            </Button>
            {!fresh && (
              <Removal
                name={String(name)}
                endpoint={endpoint}
                destination={deskPath(section)}
                busy={busy}
                notify={setMessage}
              />
            )}
          </div>
        </ClientForm>
        {editor.conflict && (
          <Conflict
            consult={editor.consult}
            review={editor.review}
            rebase={editor.rebase}
            busy={busy}
          />
        )}
        <OperationNotice message={message} />
        {section === "questions" && !fresh && <Hints id={id} data={data} />}
      </Panel>
    </Section>
  );
}
