import type { ContentBlock } from "@atlas/core";

import type { Identity } from "../archive";
import { sections } from "../graphics";
import type { Extracted, Kind } from "../model";
import { type Art, blocks } from "./blocks";
import { sameAnswer, wording } from "./quality";

export function candidate(
  item: Extracted,
  artwork: Art[],
  identities: Identity[],
  answer: string | undefined,
  kind: Kind,
) {
  const issues = [...item.issues];
  const ambiguous = item.ambiguousNumber;
  const records = identities.filter((r) => r.number === item.number);
  const record = !ambiguous && records.length === 1 ? records[0] : undefined;
  const groups = new Map<string, ContentBlock[]>();
  const pages = new Set<number>();

  for (const part of sections(item)) {
    const owner = `${item.label}/${part.name}`;
    const pictures = artwork.filter((a) => a.owners.includes(owner));

    for (const line of part.lines) {
      pages.add(line.page);
    }

    for (const pic of pictures) {
      pages.add(pic.page);
    }

    groups.set(part.name, blocks(part.lines, pictures));
  }

  const choices = item.choices.map(({ letter }, position) => ({
    letter,
    position,
    content: groups.get(`choice-${letter}`) ?? [],
  }));
  const statement = groups.get("statement") ?? [];
  const parts = item.parts.map(({ label }) => ({
    label,
    blocks: groups.get(`part-${label}`) ?? [],
  }));

  if (parts.length) {
    statement.push({ type: "subitems", items: parts });
  }

  issues.push(...wording(item, statement));

  if (choices.some((c) => !c.content.length) || parts.some((p) => !p.blocks.length)) {
    issues.push("Há alternativa ou alínea sem conteúdo extraído.");
  }

  if (
    kind !== "sum" &&
    answer &&
    answer !== "ANULADA" &&
    answer.split("/").some((letter) => !choices.some((c) => c.letter === letter))
  ) {
    issues.push("Gabarito sem alternativa correspondente.");
  }

  if (record?.answer && answer && !sameAnswer(record.answer, answer)) {
    issues.push("A resposta do catálogo difere da resposta impressa.");
  }

  if (records.length > 1) {
    issues.push("Mais de uma chave histórica tem este número.");
  }

  if (identities.length && !record && !records.length) {
    issues.push("Número sem correspondência no catálogo fornecido.");
  }

  return {
    status: "pending",
    number: item.number,
    label: item.label,
    sourceKey: record?.sourceKey,
    examSourceKey: record?.examSourceKey,
    difficulty: record?.difficulty,
    pages: [...pages].sort((a, b) => a - b),
    context: groups.get("context") ?? [],
    statement,
    choices,
    officialAnswer: ambiguous ? null : (answer ?? null),
    issues: [...new Set(issues)],
  };
}
