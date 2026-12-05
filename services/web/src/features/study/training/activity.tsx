import { Link } from "react-router";
import { type Collection, firstText, object, type RecordData, route } from "../data";

export function Activity({ item }: { item: RecordData }) {
  const kind = firstText(item.kind);
  const type = (["lesson", "question", "essay"].includes(kind) ? kind : undefined) as
    | Collection
    | undefined;
  const content = type ? object(item[type]) : {};
  const title = firstText(
    content.title,
    content.number ? `Questão ${content.number}` : "",
    item.title,
    item.note,
  );
  const href = type ? route(type, content) : undefined;
  const note = firstText(item.note);

  return title ? (
    <li>
      {href ? <Link to={href}>{title}</Link> : title}
      {note && note !== title ? <p>{note}</p> : null}
    </li>
  ) : null;
}
