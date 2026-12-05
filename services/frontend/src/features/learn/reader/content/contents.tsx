import { useId } from "react";

import { Inline } from "@/ui/material";
import { Icon } from "@/ui/symbols";

import { modelAnchor } from "../../study/math/model";
import type { ReadingPart } from "../../study/types";

export function Contents({ parts }: { parts: ReadingPart[] }) {
  const popup = useId();
  const entries = parts.flatMap((part) => {
    const title =
      part.kind === "references"
        ? "Fontes da aula"
        : part.kind === "chapter"
          ? (part.activity?.title ?? part.title)
          : part.title;
    const level = part.kind === "chapter" ? part.level : 2;

    const items = title ? [{ id: part.id, title, level }] : [];

    if (part.kind === "chapter" && part.fractionModel) {
      items.push({ ...modelAnchor, level: level + 1 });
    }

    return items;
  });

  if (entries.length < 2) {
    return null;
  }

  return (
    <div className="lessonContents">
      <button type="button" className="tocButton" popoverTarget={popup}>
        <Icon name="exam" size={16} /> Sumário
      </button>
      <nav id={popup} className="lessonToc" popover="auto" aria-label="Sumário da aula">
        <ol>
          {entries.map((item, index) => (
            <li key={item.id} data-level={item.level}>
              <a
                href={`#${item.id}`}
                onClick={(event) => {
                  event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
                }}
              >
                <small aria-hidden="true">{String(index + 1).padStart(2, "0")}</small>
                <span>
                  <Inline text={item.title} />
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
