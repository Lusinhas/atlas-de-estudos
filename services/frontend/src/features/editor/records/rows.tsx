import { useId } from "react";
import { areas, type Section } from "~/features/editor/navigation/sections";
import type { Row } from "~/features/editor/session/state";
import { Icon } from "~/ui/elements";
import { type Display, recordDisplay } from "./display";

export function Rows({
  section,
  items,
  label,
}: {
  section: string;
  items: Row[];
  label: string;
}) {
  const path = `/admin/${section}`;

  return (
    <ul
      className="editor-rows"
      aria-label={label}
      data-area={areas[section as Section]}
    >
      {items.map((item) => {
        const href = `${path}/${encodeURIComponent(String(item.id))}`;

        return <Entry key={href} href={href} display={recordDisplay(section, item)} />;
      })}
    </ul>
  );
}

function Entry({ href, display }: { href: string; display: Display }) {
  const id = useId();
  const facts = [...new Set(display.meta)].filter(
    (value) => value && value !== display.title,
  );
  const described = [
    facts.length && `${id}-facts`,
    display.summary && `${id}-summary`,
    display.tags?.length && `${id}-tags`,
  ];

  return (
    <li>
      <a
        className="editor-row"
        href={href}
        aria-labelledby={`${id}-title`}
        aria-describedby={described.filter(Boolean).join(" ") || undefined}
      >
        {display.image && (
          <span className="editor-thumb">
            <img src={display.image} alt="" loading="lazy" decoding="async" />
          </span>
        )}
        <span className="editor-row-copy">
          {facts.length > 0 && <Facts id={`${id}-facts`} facts={facts} />}
          <h3 id={`${id}-title`}>{display.title}</h3>
          {display.summary && <p id={`${id}-summary`}>{display.summary}</p>}
        </span>
        {!!display.tags?.length && (
          <span className="editor-row-tags" id={`${id}-tags`}>
            {display.tags.map((tag) => (
              <span key={tag.label} className={tag.tone ? `tag ${tag.tone}` : "tag"}>
                {tag.label}
              </span>
            ))}
          </span>
        )}
        <span className="editor-cue" aria-hidden="true">
          Editar
          <Icon name="arrow" size={16} />
        </span>
      </a>
    </li>
  );
}

function Facts({ id, facts }: { id: string; facts: string[] }) {
  return (
    <span className="editor-facts" id={id}>
      {facts.map((fact) => (
        <span key={fact}>{fact}</span>
      ))}
    </span>
  );
}
