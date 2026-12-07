import { destination } from "./activity";
import type { Stage } from "./outline";

export interface Step {
  label: string;
  href: string;
}

export function nextStep(
  stage: Stage,
  stages: Stage[],
  done: Set<string>,
  path: string,
): Step {
  const pending = (entry: Stage) => entry.items?.find((item) => !done.has(item.id));
  const current = pending(stage);

  if (current) {
    const { title, href } = destination(current);
    const started = stages.some((entry) =>
      entry.items?.some((item) => done.has(item.id)),
    );

    return { label: `${started ? "Continuar treino" : "Começar"}: ${title}`, href };
  }

  const later = stages.slice(stages.indexOf(stage) + 1).find(pending);

  if (later) {
    return { label: "Ir para a próxima etapa", href: `${path}?etapa=${later.slug}` };
  }

  return { label: "Escolher outro treino", href: "/treinos" };
}
