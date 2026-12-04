import { updateStudy } from "../../shared";
import { challenge, current } from "./access";
import { instrument } from "./network";

export async function loadSurprise(course: string, id: string, signal?: AbortSignal) {
  const initial = await current(course, id);
  const plan = await instrument(initial.active.lessonId, signal);

  await updateStudy(async (store) => {
    const { key, state, active } = await challenge(store, course, id);

    if (store.owner !== initial.owner) {
      throw new Error("O caderno ativo mudou.");
    }

    if (active.version !== initial.active.version && active.version !== plan?.version) {
      throw new Error("Reabra o treino atualizado.");
    }

    if (
      plan?.version === active.version &&
      plan.items.some(({ id }) => !active.itemIds.includes(id))
    ) {
      throw new Error("As questões recebidas não correspondem à versão do treino.");
    }

    if (!plan) {
      await store.put(key, {
        ...state,
        active: null,
        cooldownUntil: Date.now() + 60_000,
      });
    } else if (plan.version !== active.version) {
      const reset = {
        ...active,
        version: plan.version,
        itemIds: plan.items.map((item) => item.id),
        answers: {},
      };
      await store.put(key, { ...state, active: reset });
    }
  });

  return plan;
}

export async function chooseSurprise(
  course: string,
  id: string,
  version: string,
  itemId: string,
  choice: string,
  previous: string | null,
) {
  await updateStudy(async (store) => {
    const { key, active, state } = await challenge(store, course, id);

    if (
      active.version !== version ||
      !active.itemIds.includes(itemId) ||
      !/^[A-E]$/.test(choice)
    ) {
      throw new Error("Alternativa inválida para este treino.");
    }

    const saved = Object.hasOwn(active.answers, itemId) ? active.answers[itemId] : null;

    if (saved === choice) {
      return;
    }

    if (saved !== previous) {
      throw new Error("A resposta mudou em outra aba. Confira a alternativa.");
    }

    const answers = { ...active.answers, [itemId]: choice };
    await store.put(key, { ...state, active: { ...active, answers } });
  });
}
