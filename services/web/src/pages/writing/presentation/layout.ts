import { plainTextFromMarkup } from "@atlas/core";

import type { Section } from "../prompt/sections";
import { collectionTitle, directed } from "../sheets/titles";
import { namedMaterial } from "../support/boundaries";
import { speaker, testimonyTitle } from "../testimonies/author";
import { tableOf } from "./tables";

type Kind = "single" | "collection" | "task" | "tables";
interface Layout {
  kind: Kind;
  sheets: Section[];
}

export function instruction(title: string) {
  return /^(?:(?:instrução|orientação)(?:\s+geral)?|(?:instruções|orientações)(?:\s+gerais)?|regras de escrita)\s*[:.]?$/iu.test(
    plainTextFromMarkup(title).trim(),
  );
}

export function layouts(parts: Section[]): Layout[] {
  const result: Layout[] = [];

  for (const part of parts) {
    const last = result.at(-1);
    const kind = category(part);

    if (last && compatible(last, part, kind)) {
      last.sheets.push(part);
    } else {
      result.push({ kind, sheets: [part] });
    }
  }

  return result.flatMap(separateTasks);
}

function separateTasks(group: Layout): Layout[] {
  if (
    group.kind === "collection" &&
    group.sheets.length === 1 &&
    !group.sheets[0]?.group
  ) {
    return [{ kind: "single", sheets: group.sheets }];
  }

  if (group.kind !== "task") {
    return [group];
  }

  const titles = group.sheets.map((sheet) => plainTextFromMarkup(sheet.title).trim());
  const guided =
    titles.some(instruction) ||
    (titles.some((title) => /^orientação de escrita$/iu.test(title)) &&
      titles.some((title) => /^proposta(?:\s+\d+)?$/iu.test(title)));

  if (titles.length > 1 && guided) {
    return [group];
  }

  return group.sheets.map((sheet) => ({ kind: "single", sheets: [sheet] }));
}

function category(part: Section): Kind {
  if (part.group || collectionTitle(part.title)) {
    return "collection";
  }

  if (part.title && tableOf(part)) {
    return "tables";
  }

  const title = plainTextFromMarkup(part.title).trim();

  return directed(title) ||
    instruction(title) ||
    /^(?:redação|proposta)(?:\s+\d+)?[:.]?$/iu.test(title)
    ? "task"
    : "single";
}

function compatible(last: Layout, next: Section, kind: Kind) {
  if (next.group) {
    return false;
  }

  if (last.kind === "collection") {
    const group = last.sheets[0]?.group?.text;

    return group && testimonyTitle(group)
      ? Boolean(speaker(next))
      : namedMaterial(next.title);
  }

  if (last.kind !== kind) {
    return false;
  }

  return kind === "task" || (kind === "tables" && next.title === last.sheets[0]?.title);
}
