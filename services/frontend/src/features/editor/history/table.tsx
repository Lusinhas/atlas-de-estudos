import type { Row } from "~/features/editor/session/state";
import { formatDate, moment, resources, subject, tones, verbs } from "./terms";

export function Changes({ items, label }: { items: Row[]; label: string }) {
  return (
    <div className="editor-table">
      <table className="table" aria-label={label}>
        <thead>
          <tr>
            <th scope="col">Ação</th>
            <th scope="col">Recurso</th>
            <th scope="col">Identificador</th>
            <th scope="col" className="numeric">
              Data e hora
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <Change key={String(item.id)} item={item} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Change({ item }: { item: Row }) {
  const action = String(item.action);
  const type = String(item.resourceType);
  const time = moment(String(item.createdAt));
  const target = subject(type, item.resourceId);

  return (
    <tr data-invert="">
      <td data-label="Ação">
        <span className={`tag ${tones[action] ?? ""}`}>{verbs[action] ?? action}</span>
      </td>
      <td data-label="Recurso">{resources[type] ?? type}</td>
      <td data-label="Identificador">
        {target ? (
          <span className="editor-id" title={target}>
            {target}
          </span>
        ) : (
          <>
            <span aria-hidden="true">—</span>
            <span className="visually-hidden">Sem identificador</span>
          </>
        )}
      </td>
      <td data-label="Data e hora" className="numeric">
        {Number.isFinite(time.getTime()) && (
          <time dateTime={time.toISOString()}>{formatDate(time)}</time>
        )}
      </td>
    </tr>
  );
}
