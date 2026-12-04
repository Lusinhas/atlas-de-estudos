import type { Extracted, Kind, Line } from "../../model";
import { segment } from "../text";
import { appendix } from "./appendix";
import { letter, split } from "./markers";
import { opening } from "./opening";

type Choice = Extracted["choices"][number];
const objective = /\b(?:assinale|alternativa correta|qual das alternativas)\b/iu;

export function sections(question: Extracted, lines: Line[], kind: Kind) {
  let active = question.statement;
  const groups: Choice[] = [];
  let upper = true;

  const end =
    kind === "written" || (kind === "auto" && /^[A-Z]\d/u.test(question.label))
      ? appendix(lines)
      : lines.length;

  if (end < lines.length) {
    question.issues.push(
      `Conferir a vinculação da folha de respostas na página ${lines[end]?.page}.`,
    );
  }

  const reading = lines.slice(0, end).flatMap(split);
  const start = opening(reading);
  active.push(...reading.slice(0, start));

  for (const line of reading.slice(start)) {
    const marker = letter(line);

    if (!marker) {
      active.push(line);
      continue;
    }

    upper &&= marker.raw === marker.letter;
    active = [segment(line, marker.length)];
    groups.push({ letter: marker.letter, lines: active });
  }

  const written =
    kind === "written" ||
    (kind === "auto" &&
      !upper &&
      groups.length <= 3 &&
      !question.statement.some((line) => objective.test(line.text)));

  if (written) {
    question.parts = groups.map((item) => ({
      label: item.letter.toLowerCase(),
      lines: item.lines,
    }));
  } else {
    question.choices = groups;
  }

  diagnose(question, groups, kind, written);
}

function diagnose(q: Extracted, groups: Choice[], kind: Kind, written: boolean) {
  if (!q.statement.some((line) => line.text) && !q.parts.length) {
    q.issues.push("Conferir enunciado sem texto reconhecido.");
  }

  if (!written && (kind === "objective" || groups.length) && groups.length < 3) {
    q.issues.push("Conferir quantidade de alternativas reconhecidas.");
  }

  if (groups.some((item, i) => item.letter.charCodeAt(0) !== 65 + i)) {
    q.issues.push("Conferir a sequência de letras e possíveis itens ausentes.");
  }

  for (const entry of groups) {
    if (!entry.lines.some((line) => line.text)) {
      q.issues.push(`Conferir conteúdo ou figura do item ${entry.letter}.`);
    }
  }
}
