import { isComplete, readRecord } from "~/features/notebook/local";

export async function restriction(course?: string) {
  if (!course) {
    return;
  }

  const state = await readRecord("setting", `surprise:${course}`);
  const challenge = state?.challenge as
    | { slug?: string; lessonId?: string }
    | undefined;

  if (
    challenge &&
    ((await isComplete("lesson", challenge.slug ?? "")) ||
      (await isComplete("lesson", challenge.lessonId ?? "")))
  ) {
    return "Conecte-se à internet para concluir o treino surpresa desta disciplina.";
  }

  if (typeof state?.pauseUntil === "number" && state.pauseUntil > Date.now()) {
    const time = new Date(state.pauseUntil).toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });

    return `Pausa após o treino surpresa. Retome esta disciplina às ${time}.`;
  }
}
