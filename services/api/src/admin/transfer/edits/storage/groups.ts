import { Failure, invalid } from "../../../../runtime";
import { utf8 } from "../../archive";
import type { Change } from "../changes";

export function* groups(updates: Change[]) {
  let parts: string[] = [];
  let size = 2;
  let total = 0;

  for (const { key, blocks, text } of updates) {
    if (!blocks) {
      continue;
    }

    const value = JSON.stringify({ key, blocks, text });
    const bytes = utf8.encode(value).length + 1;
    total += utf8.encode(JSON.stringify(value)).length + 1;

    if (bytes > 1_800_000) {
      invalid(`A revisão da aula ${key} excede o limite do D1.`);
    }

    if (total > 28 * 1024 * 1024) {
      throw new Failure(413, "SIZE", "Divida as revisões em mais de um pacote.");
    }

    if (parts.length && size + bytes > 1_800_000) {
      yield `[${parts.join(",")}]`;
      parts = [];
      size = 2;
    }

    parts.push(value);
    size += bytes;
  }

  if (parts.length) {
    yield `[${parts.join(",")}]`;
  }
}
