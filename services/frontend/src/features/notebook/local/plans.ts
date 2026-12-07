import { entries, update } from "~/features/notebook/records";

export interface Step {
  id: string;
  due: string;
  title: string;
}

export async function scheduleReview(questionId: string) {
  const response = await fetch(
    `/api/reviews?questionId=${encodeURIComponent(questionId)}`,
  );

  if (!response.ok) {
    throw new Error("Não foi possível consultar as habilidades.");
  }

  const group = (await response.json()).items?.[0];
  const days = [2, 7, 14];
  const saved = (await entries()).filter((row) => !row.deletedAt);

  if (
    saved.some(
      (row) =>
        row.collection === "setting" &&
        row.recordId === `review:${questionId}` &&
        Array.isArray(row.value.steps),
    )
  ) {
    return 0;
  }

  const used = new Set(
    saved.filter((row) => row.collection === "answer").map((row) => row.recordId),
  );

  for (const row of saved) {
    for (const step of Array.isArray(row.value.steps) ? row.value.steps : []) {
      used.add(step.id);
    }
  }

  used.add(questionId);

  const steps: Step[] = [];

  for (const item of group?.questions ?? group?.items ?? []) {
    if (!item?.id || used.has(item.id) || steps.length >= 3) {
      continue;
    }

    const due = new Date();
    due.setDate(due.getDate() + days[steps.length]);
    steps.push({
      id: item.id,
      due: due.toISOString(),
      title: item.title ?? "Questão de revisão",
    });
    used.add(item.id);
  }

  if (steps.length) {
    await update("setting", `review:${questionId}`, (prior) => ({
      ...prior,
      questionId,
      skill: group.skill,
      title: group.title,
      steps: [...((prior.steps as Step[]) ?? []), ...steps],
    }));
  }

  return steps.length;
}

export async function relatedQuestion(questionId: string, subject = "") {
  const query = new URLSearchParams({ subjects: subject, pageSize: "24" });
  const response = await fetch(`/api/questions?${query}`);

  if (!response.ok) {
    throw new Error("Não foi possível consultar o banco de questões.");
  }

  const item = (await response.json()).items?.find(
    (item: { id: string }) => item.id !== questionId,
  );

  return item ? `/questoes/${encodeURIComponent(item.id)}` : "";
}
