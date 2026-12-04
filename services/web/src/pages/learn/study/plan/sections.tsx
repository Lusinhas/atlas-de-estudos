import type { ReactNode } from "react";
import type { Assets } from "@/ui/material";

import type { Chapter } from "../../reader/structure";
import { Application } from "../exam";
import { Adapted, adaptedTitle, sourcedExamples } from "../examples";
import { Guided } from "../guided";
import { FirstLook, type Opening } from "../opening";
import { WrittenText } from "../text";
import { Concept, Glossary, topicReadings } from "../theory";
import type { Insert, Study } from "../types";

export function examples(
  study: Study | null | undefined,
  opening: Opening | null,
  assets: Assets,
) {
  const sections: Insert[] = [];

  const entries = sourcedExamples(study?.examples ?? []);

  if (entries.length) {
    sections.push(section("exemplo", adaptedTitle, <Adapted entries={entries} />));
  }

  if (opening) {
    sections.push({
      ...section(
        "exemplo-guiado",
        "Outro exemplo guiado",
        <FirstLook item={opening} assets={assets} />,
      ),
      aliases: opening.aliases,
    });
  }

  if (study?.guided?.steps.length) {
    sections.push(
      section("estudo-guiado", study.guided.title, <Guided lab={study.guided} />),
    );
  }

  return sections;
}

export function concepts(
  chapters: Chapter[],
  study: Study | null | undefined,
  moved: Chapter[],
  course?: string,
) {
  const concept = study?.concept;
  const unit = study?.unit;
  const readings = concept ? topicReadings(concept, chapters, course) : [];
  const definition = concept?.definition.trim() ?? "";
  const unique =
    definition && !new WrittenText(moved, course).has(definition) ? definition : "";
  const detail =
    concept && (unique || readings.length)
      ? section(
          "materia-em-detalhe",
          "O assunto em detalhes",
          <Concept definition={unique} readings={readings} />,
        )
      : null;
  const glossary = unit?.terms.length
    ? section("conceitos-da-unidade", "Conceitos da unidade", <Glossary unit={unit} />)
    : null;

  return { detail, glossary };
}

export function application(study?: Study | null) {
  const item = study?.application;

  return item
    ? [section("questoes-da-unidade", "Aplique na prova", <Application item={item} />)]
    : [];
}

function section(id: string, title: string, content: ReactNode): Insert {
  return { kind: "study", id, title, content };
}
