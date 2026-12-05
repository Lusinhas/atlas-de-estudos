import { array, firstText, object, type RecordData } from "../data";

export interface Choice {
  key: string;
  label: string;
  content: unknown;
  asset: unknown;
  correct: unknown;
}

export function choices(question: RecordData): Choice[] {
  return array(question.choices ?? question.options).map((option, index) => {
    const row = object(option);
    const letter = String.fromCharCode(65 + index);
    const label = firstText(row.letter, row.label, letter);

    return {
      key: firstText(row.id, row.key, label),
      label,
      content: row.content ?? row.text ?? row.body ?? option,
      asset: row.asset,
      correct: row.correct ?? row.isCorrect,
    };
  });
}

export function grade(question: RecordData, options: Choice[], selected: string) {
  const option = options.find((candidate) => candidate.key === selected);
  if (!option) {
    return undefined;
  }

  if (typeof option.correct === "boolean") {
    return option.correct;
  }

  const raw = question.answer ?? question.correctAnswer ?? question.answerKey;
  const entry = object(raw);
  const answer = firstText(
    entry.choiceId,
    entry.id,
    entry.choice,
    entry.answer,
    raw,
  ).trim();
  if (!answer) {
    return undefined;
  }
  const expected = options.find(
    (candidate) => candidate.key === answer || candidate.label === answer,
  );
  return expected ? selected === expected.key : undefined;
}

export function feedback(result: boolean | undefined) {
  if (result === true) {
    return "Resposta correta. Registro salvo no caderno.";
  }

  if (result === false) {
    return "Resposta incorreta. Você pode registrar a causa do erro.";
  }
  return "Resposta salva no caderno.";
}
