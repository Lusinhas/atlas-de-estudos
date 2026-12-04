import { examDetailDtoSchema, questionDetailDtoSchema } from "@atlas/core";
import { type Client, confirm } from "../fixtures";
import { reviewed } from "../transcriptions/mark";
import { total } from "./guards";
import type { Sample } from "./seed";

export async function publication(
  client: Client,
  { principal, translated, target }: Sample,
) {
  const keys = [principal.get(41), translated.get(23)];
  const change = client.env.DB.prepare("UPDATE questions SET metadata=? WHERE id=?");

  for (const key of keys) {
    confirm(key, "Questão do teste existente");
    await change.bind("{}", key).run();
  }

  await total(client, target, 57);
  const list = await client.read(examDetailDtoSchema, `provas/${target}?porPagina=100`);
  confirm(
    list.questions.items.every((q) => ![23, 40, 41].includes(q.number)),
    "A língua pendente não é substituída pela questão de outro caderno",
  );
  const before = await client.read(
    questionDetailDtoSchema,
    `questoes/${principal.get(39)}?caderno=${target}`,
  );
  confirm(before.nextQuestionId === principal.get(42), "Próxima respeita conferência");

  for (const key of keys) {
    await change.bind(JSON.stringify(reviewed), key).run();
  }
}
