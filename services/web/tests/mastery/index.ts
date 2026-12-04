import type { AssessmentResultDto, LessonAssessmentDto } from "@atlas/core";

export const id = "2dee2580-da52-4c86-8286-f0bb931864d5";
export const href = "/aulas/literatura/uma-carta";

export const plan: LessonAssessmentDto = {
  lessonId: id,
  version: "v1",
  items: ["voz", "escolha", "foco"].map((key) => ({
    id: key,
    prompt: "Quem narra a cena?",
    choices: ["Mara", "Davi", "Um observador"],
  })),
};

export const passed = {
  lessonId: id,
  version: plan.version,
  total: 3,
  correct: 2,
  passed: true,
  items: plan.items.map((item, index) => ({
    id: item.id,
    correct: index < 2,
    answer: "A",
  })),
} satisfies AssessmentResultDto;
