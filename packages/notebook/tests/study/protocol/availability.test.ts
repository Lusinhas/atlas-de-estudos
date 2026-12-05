import { expect, test } from "bun:test";
import { checkSurprise, loadSurprise, readSurprise } from "../../../src";
import { Exam, studyScope } from "../support";

const scope = studyScope();

async function open() {
  const exam = new Exam();
  exam.connect();
  scope.random(0);
  await exam.complete();
  const active = await checkSurprise(exam.course, exam.change);

  if (!active) {
    throw new Error("Treino ausente.");
  }

  return { exam, active };
}

function problem(code: string, status: number) {
  return Response.json(
    { error: { code, message: "Aferição indisponível.", requestId: "teste" } },
    { status },
  );
}

test.each([
  ["conflito de operação", () => problem("CONFLICT", 409)],
  ["rota ausente", () => problem("NOT_FOUND", 404)],
  ["código de ausência em conflito", () => problem("NO_ASSESSMENT", 409)],
  [
    "conteúdo antigo da infraestrutura",
    () => new Response("<html>Conflito</html>", { status: 409 }),
  ],
  [
    "erro sem identificação",
    () => Response.json({ error: { code: "ASSESSMENT_CHANGED" } }, { status: 409 }),
  ],
  ["retirada sem código editorial", () => new Response(null, { status: 410 })],
  ["resposta vazia bem-sucedida", () => Response.json(null)],
] as const)("preserva o treino após %s", async (_label, response) => {
  const { exam, active } = await open();
  exam.response = response;

  await expect(loadSurprise(exam.course, active.id)).rejects.toThrow();
  expect(await readSurprise(exam.course)).toEqual(active);
});

test.each([
  [404, "NO_ASSESSMENT"],
  [409, "ASSESSMENT_CHANGED"],
] as const)(
  "aceita a retirada editorial confirmada por %i e %s",
  async (status, code) => {
    const { exam, active } = await open();
    exam.response = () => problem(code, status);

    expect(await loadSurprise(exam.course, active.id)).toBeNull();
    expect(await readSurprise(exam.course)).toBeNull();
  },
);

test("uma retirada atrasada preserva a aferição que já foi atualizada", async () => {
  const { exam, active } = await open();
  let notify = () => {};

  let deliver = (_response: Response) => {};
  const requested = new Promise<void>((resolve) => {
    notify = resolve;
  });
  const delayed = new Promise<Response>((resolve) => {
    deliver = resolve;
  });
  exam.response = () => {
    notify();

    return delayed;
  };

  const previous = loadSurprise(exam.course, active.id);
  await requested;
  exam.response = undefined;
  exam.version = "v2";
  const latest = await loadSurprise(exam.course, active.id);

  deliver(problem("NO_ASSESSMENT", 404));
  await expect(previous).rejects.toThrow("atualizado");
  expect((await readSurprise(exam.course))?.version).toBe(latest?.version);
});
