import { invalid } from "../../../../runtime";
import { isCollection } from "../catalog";
import { capacity, maximum } from "../planning";

export function selection(query: URLSearchParams) {
  const section = query.get("section");
  const first = query.get("first");
  const last = query.get("last");
  const revision = query.get("revision") ?? "";

  if (
    !isCollection(section) ||
    !first ||
    !last ||
    first.length > 4096 ||
    last.length > 4096 ||
    !/^[a-f0-9]{32}-\d+$/u.test(revision)
  ) {
    invalid("Faixa de exportação inválida.");
  }

  return {
    section,
    first,
    last,
    revision,
    depth: integer(query, "depth", 0, 65535),
    number: integer(query, "number", 1, 1_000_000_000),
    bytes: integer(query, "bytes", 1, maximum),
    count: integer(query, "count", 1, capacity(section)),
  };
}

export type Selection = ReturnType<typeof selection>;

function integer(query: URLSearchParams, field: string, min: number, max: number) {
  const value = query.get(field);
  const number = Number(value);

  if (
    !value ||
    !/^\d+$/u.test(value) ||
    !Number.isSafeInteger(number) ||
    number < min ||
    number > max
  ) {
    invalid("Faixa de exportação inválida.");
  }

  return number;
}
