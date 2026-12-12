import { Mark } from "~/features/editor/controls";
import type { Row } from "~/features/editor/session/state";
import { Icon } from "~/ui/elements";
import { type Column, columns, type Jump, rowActions, type Value } from "./columns";
import { recordDisplay } from "./display";

interface TableProps {
  section: string;
  items: Row[];
  label: string;
}

export function Records({ section, items, label }: TableProps) {
  const { title, cells } = columns(section);

  return (
    <div className="editor-table">
      <table className="table editor-records" aria-label={label}>
        <thead>
          <tr>
            <th scope="col">{title}</th>
            {cells.map((cell) => (
              <th key={cell.label} scope="col" className={numeric(cell)}>
                {cell.label}
              </th>
            ))}
            <th scope="col">
              <span className="visually-hidden">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <Record key={String(item.id)} section={section} item={item} cells={cells} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Record({
  section,
  item,
  cells,
}: {
  section: string;
  item: Row;
  cells: Column[];
}) {
  const href = `/admin/${section}/${encodeURIComponent(String(item.id))}`;
  const display = recordDisplay(section, item);

  return (
    <tr data-invert="">
      <th scope="row">
        <div className="editor-record">
          {display.image && (
            <span className="editor-thumb">
              <img src={display.image} alt="" loading="lazy" decoding="async" />
            </span>
          )}
          <span className="editor-record-copy">
            <a className="editor-record-link" href={href}>
              {display.title}
            </a>
            {display.detail && <small>{display.detail}</small>}
          </span>
        </div>
      </th>
      {cells.map((cell) => (
        <td key={cell.label} data-label={cell.label} className={numeric(cell)}>
          <Cell value={cell.value(item, href)} />
        </td>
      ))}
      <td className="editor-record-actions">
        {rowActions(section, item).map((action) => (
          <Action key={action.href} action={action} />
        ))}
        <span className="button small quiet editor-cue" aria-hidden="true">
          <Icon name="edit" size={16} />
          Editar
        </span>
      </td>
    </tr>
  );
}

function Cell({ value }: { value: Value }) {
  if (!value) {
    return (
      <span className="editor-none" aria-hidden="true">
        —
      </span>
    );
  }

  if (typeof value === "string") {
    return value;
  }

  if ("href" in value) {
    return (
      <a
        className="button small quiet editor-jump"
        href={value.href}
        aria-label={value.label}
      >
        {value.text}
        <Icon name="arrow" size={16} />
      </a>
    );
  }

  return <Mark tag={value} />;
}

function Action({ action }: { action: Jump }) {
  return (
    <a
      className="button small editor-row-action"
      href={action.href}
      aria-label={action.label}
    >
      <Icon name="plus" size={16} />
      {action.text}
    </a>
  );
}

function numeric(cell: Column) {
  return cell.numeric ? "numeric" : undefined;
}
