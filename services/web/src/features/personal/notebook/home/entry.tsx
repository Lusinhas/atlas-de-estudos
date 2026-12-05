import { Link } from "react-router";
import { type Entry, isObject } from "../../state";
import { EditNote } from "../edit";

const labels: Record<string, string> = {
  note: "Anotação",
  progress: "Leitura",
  answer: "Resposta",
  essay: "Rascunho de redação",
  bookmark: "Marcador",
  training: "Treino",
  setting: "Versão para revisar",
};

export function NotebookEntry({ entry }: { entry: Entry }) {
  const value = isObject(entry.value) ? entry.value : {};
  const title =
    typeof value.title === "string"
      ? value.title
      : (labels[entry.collection] ?? "Registro");
  const href =
    typeof value.href === "string" && localHref(value.href) ? value.href : undefined;
  const content = contentText(entry, value);

  return (
    <article className="panel">
      <p className="atlas-entry-kind">{labels[entry.collection] ?? "Registro"}</p>
      <h3>{href ? <Link to={href}>{title}</Link> : title}</h3>
      {content && <p className="atlas-entry-content">{content}</p>}
      {entry.collection === "note" && <EditNote entry={entry} />}
    </article>
  );
}

function contentText(entry: Entry, value: Record<string, unknown>) {
  for (const property of ["text", "choice", "body"]) {
    if (typeof value[property] === "string") {
      return value[property];
    }
  }

  if (entry.collection === "progress") {
    return value.completed ? "Concluída" : "Em andamento";
  }

  if (
    entry.collection === "setting" &&
    isObject(value.value) &&
    typeof value.value.text === "string"
  ) {
    return value.value.text;
  }
}

function localHref(href: string) {
  return href.startsWith("/") && !href.startsWith("//") && !/[\\\r\n\t]/.test(href);
}
