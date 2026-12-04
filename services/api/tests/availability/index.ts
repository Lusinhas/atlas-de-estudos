import { examDetailDtoSchema, questionDetailDtoSchema } from "@atlas/core";
import { type Client, confirm } from "../fixtures";
import { guards, total } from "./guards";
import { publication } from "./publication";
import { nums, type Sample, seed } from "./seed";

export async function availability(client: Client) {
  const sample = await seed(client);
  const all = await client.read(
    examDetailDtoSchema,
    `provas/${sample.target}?porPagina=100`,
  );

  confirm(all.exam.metadata?.totalOriginal === 60, "Sessenta posições impressas");
  confirm(
    all.questions.items.map((q) => q.number).join() === nums.join(),
    "59 números originais",
  );
  await total(client, sample.target, 59);

  const page = await client.read(
    examDetailDtoSchema,
    `provas/${sample.target}?porPagina=5&pagina=8`,
  );
  confirm(page.questions.items.at(-1)?.number === 41, "Paginação atravessa a lacuna");
  await navigation(client, sample);
  await publication(client, sample);
  await guards(client, sample);
}

async function navigation(client: Client, { principal, translated, target }: Sample) {
  const available = new Map([...principal, ...translated]);
  const steps = [
    [22, 23],
    [27, 28],
    [39, 41],
    [60, 0],
  ];

  for (const [n, next] of steps) {
    const id = available.get(n ?? 0);
    const q = await client.read(
      questionDetailDtoSchema,
      `questoes/${id}?caderno=${target}`,
    );

    confirm(q.id === id && q.exam.id === target, "Origem na variante lida");
    confirm(
      q.nextQuestionId === (available.get(next ?? 0) ?? null),
      "Identidade da próxima questão publicada",
    );
  }
}
