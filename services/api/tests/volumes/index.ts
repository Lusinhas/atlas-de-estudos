import { adminImportReportDtoSchema, questionDetailDtoSchema } from "@atlas/core";
import { type Client, confirm } from "../fixtures";
import { login } from "../fixtures/credentials";
import { clear, seed } from "./fixture";
import { legacyEssay, verifyEssays, wideQuestion } from "./legacy";
import { parts, planSchema, subjectHierarchy } from "./parts";

export async function volumes(client: Client) {
  const path = "admin/export/plan";
  await client.json(path, "GET", undefined, 401);
  await login(client);
  const empty = await client.read(planSchema, path);
  confirm(
    !empty.parts.length && Object.keys(empty.totals).length === 17,
    "Plano vazio",
  );
  const sample = await seed(client);
  const plan = await client.read(planSchema, path);
  const list = await parts(client, plan);
  const last = list.at(-1);
  confirm(
    last && plan.totals.questions === 263 && plan.totals.assets === 21,
    "Acervo completo",
  );
  const resume = await client.call(last.part.url.slice(5));
  confirm(
    await resume
      .clone()
      .arrayBuffer()
      .then((raw) => raw.byteLength === last.blob.size),
    "Download repetido da última parte",
  );
  await resume.body?.cancel();

  await clear(
    client,
    sample.assets.map(({ key }) => key),
  );
  await client.json(last.part.url.slice(5), "GET", undefined, 409);

  for (const archive of list) {
    const result = await upload(client, archive);
    confirm(
      result.report.created[archive.part.section] === archive.part.count,
      "Importação em ordem preserva todas as identidades",
    );
  }

  const again = await upload(client, last);
  confirm(
    again.report.updated[last.part.section] === last.part.count,
    "Retomada idempotente",
  );
  const id = sample.questions.at(-1);
  const detail = await client.read(questionDetailDtoSchema, `questoes/${id}`);
  confirm(
    detail.id === id && detail.statement[0]?.type === "figure",
    "Figura íntegra após restauro",
  );

  const first = sample.assets[0];
  const stored =
    first &&
    (await client.env.DB.prepare("SELECT object_key FROM assets WHERE key=?")
      .bind(first.key)
      .first<string>("object_key"));
  confirm(
    stored && (await client.env.R2.get(stored))?.size === 12,
    "Bytes do último lote",
  );

  await verifyEssays(client, sample.essays);
  const volume = list.find((entry) => entry.part.section === "essays");
  confirm(volume, "Volume das propostas");
  await upload(client, { ...volume, blob: await legacyEssay(volume.blob) });
  await client.json(`redacoes/${sample.essays[0]}`, "GET", undefined, 409);
  const bank = list.find((entry) => entry.part.section === "questions");
  confirm(bank, "Volume de questões");
  await wideQuestion(client, bank.blob);
  await subjectHierarchy(client);
}

function upload(client: Client, archive: { part: { filename: string }; blob: Blob }) {
  const form = new FormData();
  form.set("file", archive.blob, archive.part.filename);

  return client.read(adminImportReportDtoSchema, "admin/import", "POST", form);
}
