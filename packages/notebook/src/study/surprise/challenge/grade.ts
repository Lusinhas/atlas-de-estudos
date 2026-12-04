import type { AssessmentSubmissionDto } from "@atlas/core";
import { draw, updateStudy } from "../../shared";
import { proofKey, releaseAt, type SurpriseChallenge } from "../model";
import { completedLessons, eligible } from "../selection";
import { challenge, current } from "./access";
import { submit } from "./network";

export async function gradeSurprise(
  course: string,
  id: string,
  submission: AssessmentSubmissionDto,
  signal?: AbortSignal,
) {
  const { active, owner } = await current(course, id);
  verifyChoices(active, submission);

  const grade = await submit(
    active.lessonId,
    active.version,
    active.itemIds,
    submission,
    signal,
  );

  await updateStudy(async (store) => {
    if (store.owner !== owner) {
      throw new Error("O caderno ativo mudou durante a correção.");
    }

    const receiptKey = proofKey(id);
    const saved = await store.get(receiptKey);

    if (releaseAt(saved, course, active) !== null) {
      if (!eligible(await completedLessons(store, course), course, active)) {
        throw new Error("A conclusão desta aula não está mais registrada.");
      }

      return;
    }

    const { state, key, active: latest } = await challenge(store, course, id);

    verifyChoices(latest, submission);

    if (latest.version !== grade.version) {
      throw new Error("A versão corrigida não é mais a versão do treino.");
    }

    if (!grade.passed) {
      return;
    }

    const at = Date.now();
    const items = grade.items.map(({ id, correct, answer }) => ({
      id,
      correct,
      answer,
    }));
    const cooldownUntil = at + (20 + draw(26)) * 60_000;
    const receipt = {
      ...grade,
      items,
      course,
      cooldownUntil,
      verifiedAt: new Date(at).toISOString(),
    };
    await store.put(receiptKey, receipt);
    await store.put(key, {
      ...state,
      active: null,
      ticket: null,
      cooldownUntil,
    });
  });

  return grade;
}

function verifyChoices(
  challenge: SurpriseChallenge,
  submission: AssessmentSubmissionDto,
) {
  if (submission.answers.some(({ id, choice }) => challenge.answers[id] !== choice)) {
    throw new Error("As respostas salvas mudaram. Confira o treino antes de corrigir.");
  }
}
