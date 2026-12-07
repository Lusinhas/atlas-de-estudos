import type { Progress } from "~/features/reading/actions/progress";
import { type Mode, modeLink } from "~/features/reading/modes";
import type { Reading } from "~/features/reading/publication";
import { courseLink, lessonLink, places } from "~/features/study/routing";

export interface Next {
  label: string;
  detail?: string;
  href: string;
  mode?: Mode;
  anchor?: string;
}

export function nextStep(data: Reading, progress: Progress, mode: Mode): Next {
  const strategy = data.lesson.course?.slug === "estrategias-de-prova";
  const path = lessonLink(data.lesson);

  if (verifying(progress) && mode !== "exercicios") {
    const href = `${modeLink(path, "exercicios")}#verificacao`;

    return {
      label: "Fazer a verificação",
      href,
      mode: "exercicios",
      anchor: "verificacao",
    };
  }

  if (data.next) {
    const label = strategy ? "Próxima estratégia" : "Próxima aula";

    return { label, detail: data.next.title, href: lessonLink(data.next) };
  }

  return ending(data, strategy);
}

export function closingNote({ complete, approved, version }: Progress, noun: string) {
  if (!complete) {
    return `Marque a ${noun} como concluída para guardar o progresso em Meu caderno.`;
  }

  if (version && !approved) {
    return "Leitura registrada. Faça a verificação para liberar a Aula rápida.";
  }

  return version
    ? "Leitura e verificação registradas. A Aula rápida está liberada."
    : "Leitura registrada em Meu caderno.";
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

export function verifying({ version, approved }: Progress) {
  return !!version && !approved;
}
