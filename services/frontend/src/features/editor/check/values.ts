import type { Row } from "~/features/editor/session/state";

export interface CheckValue {
  prompt: string;
  choices: { letter: string; content: string }[];
  answer: string;
  explanation: string;
}

export interface CheckDraft {
  prompt: string;
  choices: Map<string, string>;
  answer: string;
  explanation: string;
}

export const letters = ["A", "B", "C", "D", "E"];
export const checkProblem = "Confira a pergunta rápida";

const limits = { prompt: 500, choice: 200, explanation: 1000 };

export function checkDraft(value: unknown): CheckDraft {
  const record = value && typeof value === "object" ? (value as Row) : {};
  const rows = Array.isArray(record.choices) ? record.choices : [];
  const choices = new Map(letters.map((letter) => [letter, ""]));

  rows.forEach((row, index) => {
    const letter = letters[index];

    if (letter) {
      choices.set(letter, content(row));
    }
  });

  return {
    prompt: text(record.prompt),
    choices,
    answer: text(record.answer),
    explanation: text(record.explanation),
  };
}

export function checkSummary(value: unknown) {
  const { prompt, answer } = checkDraft(value);

  return prompt ? `${prompt} (correta: ${answer})` : "";
}

export function checkChange(form: FormData, previous: unknown): Row {
  const next = readCheck(form);
  const before = previous ? JSON.stringify(checkValue(checkDraft(previous))) : "null";

  return JSON.stringify(next) === before ? {} : { check: next };
}

export function readCheck(form: FormData): CheckValue | null {
  const draft: CheckDraft = {
    prompt: field(form, "check-prompt"),
    choices: new Map(letters.map((letter) => [letter, field(form, `check-${letter}`)])),
    answer: field(form, "check-answer"),
    explanation: field(form, "check-explanation"),
  };
  const filled = [...draft.choices.values()].some(Boolean);

  if (!draft.prompt && !draft.explanation && !filled) {
    return null;
  }

  validate(draft);

  return checkValue(draft);
}

function checkValue({ prompt, choices, answer, explanation }: CheckDraft): CheckValue {
  const rows = letters
    .map((letter) => ({ letter, content: choices.get(letter) ?? "" }))
    .filter((row) => row.content);

  return { prompt, choices: rows, answer, explanation };
}

function validate({ prompt, choices, answer, explanation }: CheckDraft) {
  const values = letters.map((letter) => choices.get(letter) ?? "");
  const count = values.filter(Boolean).length;

  if (!prompt || prompt.length > limits.prompt) {
    fail("escreva um enunciado de até 500 caracteres.");
  }

  if (count < 2 || values.slice(0, count).some((value) => !value)) {
    fail("preencha de 2 a 5 alternativas em ordem, a partir da letra A.");
  }

  if (values.some((value) => value.length > limits.choice)) {
    fail("use até 200 caracteres em cada alternativa.");
  }

  if (!values[letters.indexOf(answer)]) {
    fail("marque como correta uma das alternativas preenchidas.");
  }

  if (!explanation || explanation.length > limits.explanation) {
    fail("escreva uma explicação de até 1.000 caracteres.");
  }
}

function fail(detail: string): never {
  throw new Error(`${checkProblem}: ${detail}`);
}

function field(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}

function content(row: unknown) {
  return row && typeof row === "object" ? text((row as Row).content) : text(row);
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
