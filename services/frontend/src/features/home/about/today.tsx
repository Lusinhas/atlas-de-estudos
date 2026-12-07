import { useEffect, useState } from "react";
import { Icon } from "~/ui/elements";

interface Counts {
  due: number;
  mistakes: number;
}

const cards = [
  [
    "due",
    "calendar",
    "Revisões para hoje",
    "Retome as questões que vencem hoje.",
    "/caderno/revisao",
  ],
  [
    "mistakes",
    "flag",
    "Erros para revisar",
    "Pratique de novo o que você classificou.",
    "/caderno/erros",
  ],
] as const;

export function Today() {
  const [counts, setCounts] = useState<Counts | null>(null);

  useEffect(() => {
    let active = true;

    pending()
      .then((value) => active && setCounts(value))
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  const shown = cards.filter(([key]) => (counts?.[key] ?? 0) > 0);

  if (!shown.length) {
    return null;
  }

  return (
    <section className="today arrive" aria-labelledby="hoje-titulo">
      <h2 id="hoje-titulo">Para hoje</h2>
      <ul>
        {shown.map(([key, icon, title, text, href]) => (
          <li key={key}>
            <a className="today-card" href={href}>
              <Icon name={icon} size={20} />
              <strong>{title}</strong>
              <span className="today-count">{counts?.[key]}</span>
              <small>{text}</small>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function pending(): Promise<Counts> {
  const { entries, listAttempts } = await import("~/features/notebook/local");
  const [rows, attempts] = await Promise.all([entries(), listAttempts()]);
  const live = rows.filter((row) => !row.deletedAt);
  const answered = (id: string) =>
    live.some((row) => row.collection === "answer" && row.recordId === id);
  const steps = live
    .filter((row) => row.collection === "setting" && Array.isArray(row.value.steps))
    .flatMap((row) => row.value.steps as { id: string; due: string }[]);

  return {
    due: steps.filter(
      (step) => Date.parse(step.due) <= Date.now() && !answered(step.id),
    ).length,
    mistakes: attempts.filter((attempt) => attempt.reason).length,
  };
}
