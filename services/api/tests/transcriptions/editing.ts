import { questionDetailDtoSchema } from "@atlas/core";
import { type Client, confirm } from "../fixtures";
import { reviewed } from "./mark";
import type { Sample } from "./seed";

export async function editing(client: Client, sample: Sample) {
  const question = `admin/questions/${sample.ids[0]}`;
  const prompt = `admin/essays/${sample.essays[0]}`;
  const statement = [{ type: "paragraph", text: "Outro comando." }];
  await verifyGradingChanges(client, question, `questoes/${sample.ids[0]}`);
  await client.json(question, "PATCH", { difficulty: "medio" });
  await client.json(`questoes/${sample.ids[0]}`);
  await client.json(question, "PATCH", { statement });
  await client.json(`questoes/${sample.ids[0]}`, "GET", undefined, 409);
  await client.json(
    question,
    "PATCH",
    { metadata: { transcription: { status: true } } },
    400,
  );
  await client.json(question, "PATCH", { metadata: reviewed });
  const approved = await client.json(`questoes/${sample.ids[0]}`);
  confirm(
    JSON.stringify(approved).includes("Outro comando."),
    "Revisão explicitamente aprovada",
  );

  await client.json(prompt, "PATCH", { theme: "Tema" });
  await client.json("redacoes/oficina-conferida");
  await client.json(prompt, "PATCH", { context: statement });
  await client.json("redacoes/oficina-conferida", "GET", undefined, 409);
  await client.json(prompt, "PATCH", { metadata: reviewed });
  await client.json("redacoes/oficina-conferida");

  await client.json(question, "PATCH", { sourceKey: "outra-fonte" });
  await client.json(`questoes/${sample.ids[0]}`, "GET", undefined, 409);
  await client.env.DB.prepare("UPDATE questions SET metadata='legado' WHERE id=?")
    .bind(sample.ids[0])
    .run();
  await client.json(question, "PATCH", {
    statement: [{ ...statement[0], text: "Leia." }],
  });
  await client.json(`questoes/${sample.ids[0]}`, "GET", undefined, 409);
}

async function verifyGradingChanges(client: Client, edit: string, path: string) {
  const choices = ["3", "4"].map((text, index) => ({
    letter: index === 0 ? "A" : "B",
    content: [{ type: "paragraph", text }],
  }));
  await client.json(edit, "PATCH", { answer: "A", choices, metadata: reviewed });
  const solution = {
    steps: [{ type: "paragraph", text: "Conte os lados da figura." }],
    parts: [],
    why: null,
    title: null,
    kind: "editorial",
    author: null,
    sourceProvider: null,
    sourcePage: null,
    sourceUrl: null,
  };
  await client.json(edit, "PATCH", { solution });
  const detail = await client.read(questionDetailDtoSchema, path);
  confirm(detail.solution?.steps.length === 1, "Explicação preserva a revisão");

  for (const change of [{ answer: "B" }, { kind: "discursiva" }]) {
    await client.json(edit, "PATCH", change);
    const pending = await client.json(path, "GET", undefined, 409);
    confirm(JSON.stringify(pending).includes("PENDING_TRANSCRIPTION"), "Nova revisão");
    await client.json(edit, "PATCH", { metadata: reviewed });
    await client.json(edit, "PATCH", change);
    await client.json(path);
  }
}
