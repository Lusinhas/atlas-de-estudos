import { useParams } from "react-router";
import { Button, Page } from "../../../../ui/styles";
import { collections } from "../../catalog";
import { type EditorSection, editorSection, fieldValue } from "../data";
import { ChoiceFields, EditorialField } from "../fields";
import { Conflict } from "./conflict";
import { useEditorial } from "./state";
import { Publication, Transcription } from "./status";

export function Editor() {
  const { section = "", id } = useParams();

  if (!editorSection(section)) {
    return (
      <Page title="Registro indisponível">
        <Button href="/admin" variant="secondary">
          Voltar à área editorial
        </Button>
      </Page>
    );
  }

  return <RecordForm key={`${section}:${id ?? ""}`} section={section} id={id} />;
}

function RecordForm({ section, id }: { section: EditorSection; id?: string }) {
  const collection = collections[section];
  const editor = useEditorial(section, collection.path, id);
  const destination = { href: `/admin/${section}`, label: collection.title };

  return (
    <Page
      title={id ? "Editar registro" : "Criar registro"}
      back={destination}
      description={collection.title}
    >
      {editor.notice && (
        <p role={editor.notice.error ? "alert" : "status"}>{editor.notice.text}</p>
      )}
      {id && !editor.record && !editor.notice && (
        <p role="status">Carregando registro…</p>
      )}
      {(!id || editor.record) && (
        <form
          className="panel atlas-admin-form"
          onSubmit={editor.save}
          key={editor.record?.revision}
        >
          {editor.schema.map((field) => (
            <EditorialField
              key={field.key}
              field={field}
              {...fieldValue(editor.record, field)}
            />
          ))}
          {section === "questoes" && <ChoiceFields record={editor.record} />}
          {(section === "questoes" || section === "redacoes") && id && (
            <Transcription record={editor.record} />
          )}
          {section === "aulas" && <Publication record={editor.record} />}
          {editor.conflict && (
            <Conflict
              current={editor.remote}
              schema={editor.schema}
              load={editor.consult}
              approve={editor.accept}
            />
          )}
          <div className="actions">
            <Button type="submit" disabled={editor.busy || editor.conflict}>
              {editor.busy ? "Salvando…" : id ? "Salvar registro" : "Criar registro"}
            </Button>
            <Button href={destination.href} variant="secondary">
              Voltar à coleção
            </Button>
            {section === "questoes" && id && (
              <Button
                variant="secondary"
                href={`/admin/questoes/${encodeURIComponent(id)}/pistas`}
              >
                Editar pistas
              </Button>
            )}
          </div>
        </form>
      )}
    </Page>
  );
}
