import { invalid, isRow, type Row } from "../../../../runtime";

const fields = [
  "sourceKey",
  "before",
  "previous",
  "content",
  "introduction",
  "bankExamples",
];

type Identity = Row & { sourceKey: string; before: string; previous?: string };

export function validateKey(value: unknown, keys: Set<string>): Identity {
  if (
    !isRow(value) ||
    Object.keys(value).some((key) => !fields.includes(key)) ||
    typeof value.sourceKey !== "string" ||
    !value.sourceKey ||
    value.sourceKey.length > 2048 ||
    keys.has(value.sourceKey) ||
    !signature(value.before) ||
    (value.previous !== undefined && !signature(value.previous))
  ) {
    invalid("Cada revisão precisa de uma chave única, assinatura e conteúdo.");
  }

  return {
    ...value,
    sourceKey: value.sourceKey,
    before: value.before,
    previous: value.previous,
  };
}

export function signature(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{64}$/u.test(value);
}
