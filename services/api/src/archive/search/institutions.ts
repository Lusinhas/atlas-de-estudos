import { institutionNames } from "@atlas/core/citations";
import { rows } from "../../runtime";

interface Institution {
  id: string;
  slug: string;
  shortName: string;
  name: string;
}

export function words(value: string) {
  const plain = value
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase();

  return plain.match(/[\p{L}\p{N}]+/gu) ?? [];
}

export async function matchInstitutions(db: D1Database, tokens: string[]) {
  const institutions = await rows<Institution>(
    db,
    "SELECT id,slug,short_name AS shortName,name FROM institutions",
  );
  const aliases = new Map<string, Set<string>>();

  for (const institution of institutions) {
    for (const value of institutionNames(institution)) {
      const phrase = words(value).join(" ");
      const ids = aliases.get(phrase) ?? new Set<string>();

      ids.add(institution.id);
      aliases.set(phrase, ids);
    }
  }

  return separate(tokens, aliases);
}

function separate(tokens: string[], aliases: Map<string, Set<string>>) {
  const phrases = [...aliases].map(([phrase, ids]) => ({
    parts: phrase.split(" "),
    ids,
  }));
  phrases.sort((a, b) => b.parts.length - a.parts.length);
  const institutions = new Set<string>();
  const remainder: string[] = [];

  for (let index = 0; index < tokens.length; ) {
    const match = phrases.find(({ parts }) =>
      parts.every((part, offset) => tokens[index + offset] === part),
    );

    if (match) {
      for (const id of match.ids) {
        institutions.add(id);
      }

      index += match.parts.length;
    } else {
      remainder.push(tokens[index] ?? "");
      index++;
    }
  }

  return { institutions: [...institutions], remainder };
}
