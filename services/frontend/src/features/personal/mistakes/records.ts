import { readRevision, removeEntry, vault, writeEntry } from "@atlas/notebook";

import { object } from "@/application/data/notebook";

export const causes = {
  conceito: "Conceito",
  interpretacao: "Interpretação",
  calculo: "Cálculo",
  tempo: "Tempo",
};

export interface ErrorQuestion {
  id: string;
  title: string;
  href: string;
  subject?: string;
  subjectId?: string;
}

export interface Mistake extends ErrorQuestion {
  reason: keyof typeof causes;
}

const prefix = "question-error:";
export const errorId = (id: string) => prefix + id;
export const vaultSubscribe = vault.listen;

export async function privateOwner() {
  const revision = await readRevision("setting", "simulation-owner");

  return revision.owner ?? "local";
}

export function mistake(value: unknown): Mistake | undefined {
  const row = object(value);

  if (
    typeof row.id !== "string" ||
    typeof row.title !== "string" ||
    typeof row.href !== "string" ||
    typeof row.reason !== "string" ||
    !Object.hasOwn(causes, row.reason)
  ) {
    return;
  }

  return {
    id: row.id,
    title: row.title,
    href: row.href,
    subject: typeof row.subject === "string" ? row.subject : undefined,
    subjectId: typeof row.subjectId === "string" ? row.subjectId : undefined,
    reason: row.reason as keyof typeof causes,
  };
}

export async function classify(value: Mistake, owner: string) {
  const recordId = errorId(value.id);
  const current = await modification(recordId, owner);
  await writeEntry({ collection: "setting", recordId, value }, current.token);
}

export async function clearClassification(id: string, owner: string) {
  const recordId = errorId(id);
  const current = await modification(recordId, owner);

  await removeEntry("setting", recordId, current.token);
}

async function modification(recordId: string, owner: string) {
  const current = await readRevision("setting", recordId);

  if (owner !== (current.owner ?? "local")) {
    throw new Error("O caderno mudou. Abra novamente esta questão.");
  }

  return current;
}
