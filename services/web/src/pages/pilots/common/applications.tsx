import type { LessonDetailDto } from "@atlas/core";
import { CircuitLab } from "../circuit";
import { Diagnostic, DiagnosticReturn, interest, probes } from "../diagnosis";

interface Props {
  lesson: LessonDetailDto["lesson"];
  mode: string;
  returning: boolean;
}

export function Application({ lesson, mode, returning }: Props) {
  const { id, course, urlSlug } = lesson;

  if (course.slug === "matematica") {
    if (mode === "teoria" && urlSlug === interest) {
      return <Diagnostic id={id} />;
    }

    if (returning && probes.some((probe) => probe.slug === urlSlug)) {
      return <DiagnosticReturn />;
    }
  }

  if (
    mode === "teoria" &&
    course.slug === "fisica" &&
    urlSlug === "corrente-circuitos-e-consumo-de-energia"
  ) {
    return <CircuitLab />;
  }

  return null;
}
