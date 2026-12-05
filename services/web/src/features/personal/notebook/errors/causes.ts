import { type Entry, isObject } from "../../state";

export const causes = {
  conceito: "Conceito",
  interpretacao: "Interpretação",
  calculo: "Cálculo",
  tempo: "Tempo",
} as const;

type Reason = keyof typeof causes;

export type ErrorQuestion = {
  id: string;
  title: string;
  href: string;
  subject?: string;
  subjectId?: string;
};

export type Mistake = ErrorQuestion & { reason: Reason };
export const mistakePrefix = "question-error:";

export function mistakeId(id: string) {
  return `${mistakePrefix}${id}`;
}

export function isReason(value: string): value is Reason {
  return Object.hasOwn(causes, value);
}

export function mistakeValue(input: unknown): Mistake | undefined {
  if (
    !isObject(input) ||
    typeof input.reason !== "string" ||
    !isReason(input.reason) ||
    typeof input.id !== "string" ||
    typeof input.title !== "string" ||
    typeof input.href !== "string"
  ) {
    return;
  }

  return {
    id: input.id,
    title: input.title,
    href: input.href,
    reason: input.reason,
    subject: typeof input.subject === "string" ? input.subject : undefined,
    subjectId: typeof input.subjectId === "string" ? input.subjectId : undefined,
  };
}

export function classified(entries: Entry[]) {
  return entries.flatMap((entry) => {
    if (entry.collection !== "setting" || !entry.recordId.startsWith(mistakePrefix)) {
      return [];
    }
    const value = mistakeValue(entry.value);

    return value ? [{ ...value, owner: entry.owner }] : [];
  });
}
