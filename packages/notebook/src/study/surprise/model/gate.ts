import { identifier, object } from "../../shared";

export interface SurpriseChallenge {
  id: string;
  lessonId: string;
  completion?: { course: string; lessonId: string; slug: string; at: string };
  title: string;
  version: string;
  itemIds: string[];
  answers: Record<string, string>;
}

export interface Gate {
  active: SurpriseChallenge | null;
  cooldownUntil: number;
  ticket: string | null;
  ticketUntil: number;
}

export function gate(value: unknown): Gate {
  const raw = object(value);

  return {
    active: parseChallenge(raw.active),
    cooldownUntil: time(raw.cooldownUntil),
    ticketUntil: time(raw.ticketUntil),
    ticket: typeof raw.ticket === "string" ? raw.ticket : null,
  };
}

function parseChallenge(found: unknown) {
  const active = object(found);

  if (
    !identifier(active.id) ||
    !identifier(active.lessonId) ||
    typeof active.title !== "string" ||
    typeof active.version !== "string" ||
    !active.version.length ||
    active.version.length > 128 ||
    !Array.isArray(active.itemIds) ||
    active.itemIds.length !== 3 ||
    !active.itemIds.every(
      (id) => typeof id === "string" && id.length > 0 && id.length <= 128,
    ) ||
    new Set(active.itemIds).size !== 3 ||
    !active.answers ||
    typeof active.answers !== "object" ||
    Array.isArray(active.answers)
  ) {
    return null;
  }

  return cleanAnswers(active as unknown as SurpriseChallenge);
}

function time(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function cleanAnswers(active: SurpriseChallenge): SurpriseChallenge {
  const choices = Object.entries(active.answers).filter(
    ([id, choice]) =>
      active.itemIds.includes(id) &&
      typeof choice === "string" &&
      /^[A-E]$/.test(choice),
  );

  return { ...active, answers: Object.fromEntries(choices) };
}
