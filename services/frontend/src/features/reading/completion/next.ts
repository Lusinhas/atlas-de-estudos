import { type Mode, modeLink } from "~/features/reading/modes";
import type { Progress } from "~/features/reading/progress";
import type { Reading } from "~/features/reading/publication";
import type { Stage } from "~/features/reading/trail";
import { courseLink, lessonLink, places } from "~/features/study/routing";

export interface Target {
  lead: string;
  name?: string;
  href: string;
  mode?: Mode;
  anchor?: string;
}

export function stageTarget(data: Reading, list: readonly Stage[], mode: Mode): Target {
  const index = list.findIndex((stage) => stage.key === mode);
  const after = list[index + 1];

  if (after && after.state !== "locked") {
    const href = modeLink(lessonLink(data.lesson), after.key);

    return { lead: "Próxima etapa", name: after.name, href, mode: after.key };
  }

  return lessonTarget(data);
}

export function lessonTarget(data: Reading): Target {
  const strategy = data.lesson.course?.slug === "estrategias-de-prova";

  if (data.next) {
    const lead = strategy ? "Próxima estratégia" : "Próxima aula";

    return { lead, name: data.next.title, href: lessonLink(data.next) };
  }

  return ending(data, strategy);
}

export function verificationTarget(path: string): Target {
  return {
    lead: "Fazer a verificação",
    href: `${modeLink(path, "exercicios")}#verificacao`,
    mode: "exercicios",
    anchor: "verificacao",
  };
}

export function targetLabel({ lead, name }: Target) {
  return name ? `${lead}: ${name}` : lead;
}

export function completionLabel(progress: Progress, strategy: boolean) {
  if (verifying(progress)) {
    return "Concluir sem verificar";
  }

  return strategy ? "Concluir estratégia" : "Concluir aula";
}

export function verifying({ version, approved }: Progress) {
  return !!version && !approved;
}

function ending({ lesson, stage }: Reading, strategy: boolean): Target {
  if (strategy) {
    return { lead: "Ver estratégias de prova", href: places.strategies.href };
  }

  if (stage?.trackSlug) {
    return {
      lead: "Abrir treino da etapa",
      href: `/treinos/${stage.trackSlug}?etapa=${stage.slug}`,
    };
  }

  const href = lesson.course ? courseLink(lesson.course.slug) : places.library.href;

  return { lead: "Ver aulas do curso", href };
}
