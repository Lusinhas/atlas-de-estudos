import { type Mode, modeLink } from "~/features/reading/modes";
import type { Progress } from "~/features/reading/progress";
import type { Reading } from "~/features/reading/publication";
import { courseLink, lessonLink, places } from "~/features/study/routing";

export interface Next {
  label: string;
  href: string;
  mode?: Mode;
  anchor?: string;
}

export function nextStep(data: Reading, progress: Progress, mode: Mode): Next {
  const strategy = data.lesson.course?.slug === "estrategias-de-prova";
  const path = lessonLink(data.lesson);

  if (verifying(progress) && mode !== "exercicios") {
    return {
      label: "Fazer a verificação",
      href: `${modeLink(path, "exercicios")}#verificacao`,
      mode: "exercicios",
      anchor: "verificacao",
    };
  }

  if (data.next) {
    const kind = strategy ? "Próxima estratégia" : "Próxima aula";

    return { label: `${kind}: ${data.next.title}`, href: lessonLink(data.next) };
  }

  return ending(data, strategy);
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

function ending({ lesson, stage }: Reading, strategy: boolean): Next {
  if (strategy) {
    return { label: "Ver estratégias de prova", href: places.strategies.href };
  }

  if (stage?.trackSlug) {
    return {
      label: "Abrir treino da etapa",
      href: `/treinos/${stage.trackSlug}?etapa=${stage.slug}`,
    };
  }

  const href = lesson.course ? courseLink(lesson.course.slug) : places.library.href;

  return { label: "Ver aulas do curso", href };
}
