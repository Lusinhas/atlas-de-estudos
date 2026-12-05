import { adminImportReportDtoSchema } from "@atlas/core";
import { tar, untar } from "../../src/admin/transfer/archive/tar";
import { Client, confirm } from "../fixtures";
import { boundedBindings } from "../fixtures/database";

export async function verifyEssays(client: Client, ids: string[]) {
  await client.json(`redacoes/${ids[0]}`);
  await client.json(`redacoes/${ids[1]}`, "GET", undefined, 409);
}

export async function legacyEssay(blob: Blob) {
  const files = await unpack(blob);
  const path = "content/essays.json";
  const rows: Record<string, unknown>[] = JSON.parse(
    new TextDecoder().decode(files.get(path)),
  );

  for (const row of rows) {
    delete row.metadata;
  }

  files.set(path, new TextEncoder().encode(JSON.stringify(rows)));

  return new Response(tar(files)).blob();
}

export async function wideQuestion(client: Client, blob: Blob) {
  const files = await unpack(blob);
  const path = "content/questions.json";
  const [question] = JSON.parse(new TextDecoder().decode(files.get(path)));
  const content = [{ type: "paragraph", text: "a".repeat(118_000) }];
  const choices = Array.from({ length: 18 }, (_, position) => ({
    id: crypto.randomUUID(),
    letter: String(position + 1),
    position,
    assetId: null,
    content,
  }));
  const limited = new Client({ ...client.env, DB: boundedBindings(client.env.DB) });
  limited.headers = new Headers(client.headers);

  const data = await pack(files, path, { ...question, choices });
  const result = await limited.read(
    adminImportReportDtoSchema,
    "admin/import",
    "POST",
    data,
  );
  confirm(result.report.updated.questions === 1, "Lote amplo restaura a questão");
  const query = client.env.DB.prepare(`SELECT count(*) AS count,
    sum(length(json_extract(content,'$[0].text'))) AS bytes
    FROM question_choices WHERE question_id=?`).bind(question.id);
  const stored = await query.first();
  confirm(stored?.count === 18 && stored.bytes === 2_124_000, "Alternativas completas");

  const duplicate = choices.map((choice, index) =>
    index === choices.length - 1 ? { ...choice, id: choices[0]?.id } : choice,
  );
  const invalid = await pack(files, path, { ...question, choices: duplicate });
  await limited.json("admin/import", "POST", invalid, 409);
  confirm(
    JSON.stringify(await query.first()) === JSON.stringify(stored),
    "Falha no último grupo reverte a exclusão e todos os grupos anteriores",
  );
}

async function pack(
  files: Awaited<ReturnType<typeof unpack>>,
  path: string,
  question: unknown,
) {
  files.set(path, new TextEncoder().encode(JSON.stringify([question])));
  const data = new FormData();
  data.set("file", await new Response(tar(files)).blob(), "questoes.tar.gz");

  return data;
}

async function unpack(blob: Blob) {
  const data = await new Response(
    blob.stream().pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer();

  return untar(new Uint8Array(data));
}
