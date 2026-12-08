import { Icon } from "~/ui/elements";

export interface Part {
  id: string;
  title: string;
  minutes?: number;
  status: "read" | "current" | "open";
}

interface Props {
  parts: readonly Part[];
  open: boolean;
}

export function Parts({ parts, open }: Props) {
  if (parts.length < 2) {
    return null;
  }

  return (
    <div className="st-trail-parts" data-open={open || undefined} inert={!open}>
      <ol>
        {parts.map((part) => (
          <Item key={part.id} part={part} />
        ))}
      </ol>
    </div>
  );
}

function Item({ part }: { part: Part }) {
  const { id, title, minutes, status } = part;
  const time = minutes ? `${minutes} min` : undefined;
  const name = [title, time, status === "read" && "lida"].filter(Boolean).join(", ");

  return (
    <li data-status={status}>
      <a
        href={`#${id}`}
        data-invert=""
        aria-current={status === "current" ? "location" : undefined}
        aria-label={name}
      >
        <span className="st-trail-dot" aria-hidden="true">
          {status === "read" && <Icon name="check" size={12} />}
        </span>
        <span className="st-trail-part">{title}</span>
        {time && <span className="st-trail-time">{time}</span>}
      </a>
    </li>
  );
}
