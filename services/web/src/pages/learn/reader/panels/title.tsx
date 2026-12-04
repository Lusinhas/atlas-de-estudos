import { createElement, useId } from "react";

import { Inline } from "@/ui/material";
import { Icon } from "@/ui/symbols";

import type { Role } from "../cards/types";
import type { Chapter } from "../structure";

const symbols = {
  method: "compass",
  review: "book",
  opening: "compass",
  example: "book",
  exercise: "write",
} as const;

export function ChapterTitle({ chapter, role }: { chapter: Chapter; role: Role }) {
  const identity = useId();
  const label =
    chapter.activity?.label ??
    (chapter.exampleTitle ? "Exemplo resolvido" : "Exercício");
  const activity =
    chapter.activity?.title ?? chapter.exampleTitle ?? chapter.exerciseTitle;
  const described = Boolean(chapter.activity && label);
  const icon =
    role === "theory" || role === "concept" || role === "preface"
      ? undefined
      : chapter.activity?.kind === "advanced"
        ? "compass"
        : symbols[role];

  return createElement(
    `h${chapter.level}`,
    {
      id: chapter.id,
      "aria-label": !chapter.activity && activity ? chapter.title : undefined,
      "aria-labelledby": described ? `${identity}-title` : undefined,
      "aria-describedby": described ? `${identity}-kind` : undefined,
      className: icon ? "lessonHeading symbolic" : "lessonHeading plain",
    },
    icon && !described && <Icon name={icon} size={19} />,
    <span>
      {activity && label && (
        <small id={described ? `${identity}-kind` : undefined} className="exampleKind">
          {described && icon && <Icon name={icon} size={14} />}
          {label}
        </small>
      )}
      {described ? (
        <span id={`${identity}-title`}>
          <Inline text={activity ?? ""} />
        </span>
      ) : (
        <Inline text={activity ?? chapter.title ?? ""} />
      )}
    </span>,
  );
}
