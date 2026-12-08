import { type RefObject, useEffect, useState } from "react";
import { checkProblem } from "~/features/editor/check";
import type { FieldName } from "~/features/editor/fields";
import { missingImage } from "~/features/editor/icons";

export type Place = FieldName | "remove";

export interface Problem {
  field: Place;
  message: string;
}

const places: [Place, readonly string[]][] = [
  [
    "slug",
    [
      "Use no identificador letras sem acento, números, hífens ou sublinhados.",
      "Já existe uma categoria com este identificador.",
      "Já existe uma disciplina com este identificador.",
      "Esta disciplina já tem uma etapa com este identificador.",
      "O identificador da categoria não muda depois da criação.",
    ],
  ],

  ["area", ["Escolha uma categoria cadastrada."]],

  ["courseId", ["Escolha uma disciplina cadastrada."]],

  [
    "icon",
    [
      "Escolha um dos ícones predefinidos.",
      "Use um ícone predefinido ou uma imagem própria, não os dois.",
      "A imagem do ícone não foi encontrada.",
      "O ícone precisa ser uma imagem PNG, JPEG ou WebP.",
      missingImage,
    ],
  ],
];

export function locate(error: unknown, fallback?: Place): Problem | undefined {
  const message = error instanceof Error ? error.message : "";
  const known = places.find(([, messages]) => messages.includes(message));
  const check = message.startsWith(checkProblem) ? "check" : undefined;
  const field = known?.[0] ?? check ?? fallback;

  return field && message ? { field, message } : undefined;
}

export function useProblem(form: RefObject<HTMLFormElement | null>) {
  const [problem, setProblem] = useState<Problem>();

  useEffect(() => {
    if (problem && problem.field !== "remove") {
      focusField(form.current, problem.field);
    }
  }, [problem, form]);

  async function guard<T>(task: () => Promise<T>, fallback?: Place) {
    setProblem(undefined);

    try {
      return await task();
    } catch (error) {
      setProblem(locate(error, fallback));
      throw error;
    }
  }

  const report = (error: unknown) => setProblem(locate(error));

  return { problem, guard, report };
}

function focusField(form: HTMLFormElement | null, field: string) {
  const name = CSS.escape(field);
  const control =
    form?.querySelector<HTMLElement>(`[name="${name}"]:checked`) ??
    form?.querySelector<HTMLElement>(`[name="${name}"]`);

  control?.focus();
}
