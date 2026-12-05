import type { ContentBlock } from "@atlas/core";
import { useContext } from "react";

import { Capture } from "@/application/data/notebook";
import type { Chapter } from "../structure";

import { PracticeBook } from "./context";
import { exerciseKey } from "./key";

export function ResponseField({
  chapter,
  prompt,
  multiple = false,
}: {
  chapter: Chapter;
  prompt: ContentBlock[];
  multiple?: boolean;
}) {
  const book = useContext(PracticeBook);

  if (!book || chapter.style !== "exercise") {
    return null;
  }

  const title = chapter.title ?? "Pratique";
  const key = chapter.answerKey ?? title;
  const id = exerciseKey(book.id, key, !chapter.answerKey || multiple ? prompt : []);

  return (
    <div className="exerciseField" id={id}>
      <Capture
        key={id}
        collection="note"
        id={id}
        title={`${book.title} · ${chapter.activity?.title ?? title}`}
        href={`${book.href}?modo=exercicios#${id}`}
        label="Sua resposta"
        placeholder="Escreva seu raciocínio."
        rows={3}
        submit="Salvar resposta"
        answer
      />
    </div>
  );
}
