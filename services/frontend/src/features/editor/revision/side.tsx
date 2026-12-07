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
  hints?: string;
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
    <section className="board" aria-labelledby={id}>
      <h3 className="board-title" id={id}>
        Situação do registro
      </h3>
      <div className="field-rows">
        {tags.length > 0 && (
          <p className="chips">
            {tags.map((tag) => (
              <span key={tag.label} className={`tag ${tag.tone ?? ""}`}>
                {tag.label}
              </span>
            ))}
          </p>
        )}
        {lesson && <Input name="publication" value={fields?.publishedAt} />}
        {reviewed && <Review verified={fields?.verified} />}
      </div>
    </section>
  );
}

export function Commands(props: CommandsProps) {
  const { editing, pending, blocked, back, hints, problem, remove } = props;
  const refusal = problem ? "editor-remove-problem" : undefined;

  return (
    <section className="board" aria-labelledby="editor-commands">
      <h3 className="board-title" id="editor-commands">
        Ações do registro
      </h3>
      <div className="board-row editor-record-actions">
        <button className="button primary" type="submit" disabled={pending || blocked}>
          <Icon name="save" size={16} />
          {editing ? "Salvar registro" : "Criar registro"}
        </button>
        {hints && (
          <a className="button" href={hints}>
            <Icon name="note" size={16} />
            Editar pistas
          </a>
        )}
        <a className="button quiet" href={back}>
          <Icon name="back" size={16} />
          Voltar à coleção
        </a>
        {editing && <Remove pending={pending} described={refusal} confirm={remove} />}
        {refusal && problem && <Problem id={refusal} message={problem} />}
      </div>
    </section>
  );
}
