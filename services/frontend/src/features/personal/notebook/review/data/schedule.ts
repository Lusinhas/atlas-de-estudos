import { loadPrivate, notebookEntries, privateOwner } from "../../../state";
import { saveOnce } from "../../../state/journal";
import {
  planPrefix,
  plans,
  type Question,
  type ReviewPlan,
} from "../../../state/review";

type Skill = { skill: string; title: string; questions: Question[] };
const day = 86_400_000;
const intervals = [2, 7, 14];

export async function schedule(
  sourceId: string,
  title: string,
  expectedOwner?: string,
) {
  const owner = expectedOwner ?? (await privateOwner());
  const id = `${planPrefix}${sourceId}`;

  if (await loadPrivate("setting", id, owner)) {
    return "already";
  }

  const [eligible, available, entries] = await Promise.all([
    skills(sourceId),
    skills(),
    notebookEntries(),
  ]);
  const skill = eligible.find((group) =>
    group.questions.some((question) => question.id === sourceId),
  );
  if (!skill) {
    return "ineligible";
  }

  const used = new Set([sourceId]);
  for (const record of entries) {
    if (record.owner === owner && record.collection === "answer") {
      used.add(record.recordId);
    }
  }
  for (const plan of plans(entries.filter((entry) => entry.owner === owner))) {
    for (const step of plan.steps) {
      used.add(step.id);
    }
  }

  const pool = available.find((group) => group.skill === skill.skill)?.questions ?? [];
  const picks: Question[] = [];

  for (const question of pool) {
    if (picks.length === intervals.length) {
      break;
    }
    if (used.has(question.id)) {
      continue;
    }

    used.add(question.id);
    picks.push(question);
  }

  if (!picks.length) {
    return "empty";
  }

  const now = Date.now();
  const plan: ReviewPlan = {
    sourceId,
    title,
    skill: skill.title,
    steps: picks.map((question, index) => ({
      ...question,
      dueAt: new Date(now + intervals[index] * day).toISOString(),
    })),
  };
  const added = await saveOnce("setting", id, plan, owner);

  return added ? "scheduled" : "already";
}

async function skills(question?: string): Promise<Skill[]> {
  const params = question ? `?questionId=${encodeURIComponent(question)}` : "";
  const response = await fetch(`/api/reviews${params}`);

  if (!response.ok) {
    throw new Error("Não foi possível consultar o catálogo de revisão.");
  }

  const data = (await response.json()) as { items: Skill[] };
  return Array.isArray(data.items) ? data.items : [];
}
