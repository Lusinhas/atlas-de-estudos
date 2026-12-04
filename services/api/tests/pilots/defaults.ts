import { candidates } from "../../src/archive/pilots/selection";
import { type Client, confirm } from "../fixtures";
import legacy from "../selections/legacy.json";
import { keys, lessonKey } from "./fixture";
import { download } from "./schemas";

export async function defaults(client: Client, lesson: string) {
  const db = client.env.DB;
  const set = db.prepare(
    `UPDATE lesson_studies SET document=json_set(document,
      '$.bankExamplesRevised',json('true'),'$.bankExamples',json(?))
     WHERE source_key=?`,
  );
  const path = `offline/${lesson}`;
  await set.bind(JSON.stringify(legacy[lessonKey]), lessonKey).run();

  const packet = await client.read(download, path);
  confirm(
    packet.questions.length === 5 && packet.lesson.study?.examples.length,
    "O pacote histórico mantém os exercícios e o estudo sem rede",
  );
  await set.bind("[]", lessonKey).run();
  await client.json(path, "GET", undefined, 404);
  await db
    .prepare(
      `UPDATE lesson_studies SET document=json_remove(document,
      '$.bankExamplesRevised','$.bankExamples') WHERE source_key=?`,
    )
    .bind(lessonKey)
    .run();

  await alternate(client, path);
}

async function alternate(client: Client, path: string) {
  const first = keys[0];
  const later = keys.at(-1);
  confirm(first && later && first !== later, "Duas fontes distintas do piloto");
  const swap = client.env.DB.prepare(
    "UPDATE questions SET source_key=? WHERE source_key=?",
  );
  await swap.bind(later, first).run();

  const restored = await client.read(download, path);
  confirm(restored.questions.length === 5, "Uma fonte suplente completa o conjunto");
  const protectedKey =
    "unesp-2014-1-fase-vestibular-regular-conhecimentos-gerais-versao-1-objetiva--89";
  await swap.bind(protectedKey, later).run();

  const found = await candidates(client.env.DB, [protectedKey, keys[1] ?? ""]);
  confirm(!found.has(protectedKey) && found.size === 1, "Aferição padrão protegida");
  await client.json(path, "GET", undefined, 404);
  await swap.bind(first, protectedKey).run();
}
