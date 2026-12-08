import { useId } from "react";
import { Problem } from "~/features/editor/controls";
import { Input } from "~/features/editor/fields";
import {
  publication,
  type Row,
  type Tag,
  transcription,
} from "~/features/editor/session/state";
import { Icon } from "~/ui/elements";
import { Remove } from "./remove";
import { Review } from "./review";

interface StatusProps {
  resource: string;
  baseline?: Row;
  fields?: Row;
}

interface CommandsProps {
  editing: boolean;
  pending: boolean;
  blocked: boolean;
  back: string;
  problem?: string;
  remove: () => void;
}

export function Status({ resource, baseline, fields }: StatusProps) {
  const id = useId();
  const lesson = resource === "lessons";
  const reviewed = !!baseline && ["questions", "essays"].includes(resource);
  const tags: Tag[] = [
    ...(lesson && baseline ? [publication(fields)] : []),
    ...(reviewed ? [transcription(baseline)] : []),
  ];

  if (!lesson && !reviewed) {
    return null;
  }

  return (
    <section className="editor-side-block" aria-labelledby={id}>
      <h2 id={id}>Situação do registro</h2>
      {tags.length > 0 && (
        <p className="editor-side-tags">
          {tags.map((tag) => (
            <span key={tag.label} className={`tag ${tag.tone ?? ""}`}>
              {tag.label}
            </span>
          ))}
        </p>
      )}
      {lesson && <Input name="publication" value={fields?.publishedAt} />}
      {reviewed && <Review verified={fields?.verified} />}
    </section>
  );
}

export function Commands(props: CommandsProps) {
  const { editing, pending, blocked, back, problem, remove } = props;
  const refusal = problem ? "editor-remove-problem" : undefined;

  return (
    <section
      className="editor-side-block editor-commands"
      aria-labelledby="editor-commands"
    >
      <h2 id="editor-commands">Ações do registro</h2>
      <div className="editor-record-actions">
        <button
          className="button primary"
          type="submit"
          disabled={blocked}
          aria-disabled={pending || undefined}
          data-busy={pending || undefined}
        >
          <Icon name="save" size={16} />
          {editing ? "Salvar registro" : "Criar registro"}
        </button>
        <a className="button quiet" href={back}>
          <Icon name="back" size={16} />
          Voltar à coleção
        </a>
        {editing && (
          <div className="editor-danger">
            <Remove pending={pending} described={refusal} confirm={remove} />
            {refusal && problem && <Problem id={refusal} message={problem} />}
          </div>
        )}
      </div>
    </section>
  );
}
