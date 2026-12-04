import { isRow } from "../../src/runtime";
import { type Client, confirm } from "../fixtures";
import { planSchema } from "../volumes/parts";

export async function preserved(client: Client, id: string, lesson: string) {
  const question = `admin/questions/${id}`;
  const editor = `admin/assessments/${lesson}`;
  const raw = (await client.json(question)).question;
  confirm(isRow(raw) && isRow(raw.metadata), "Metadados editoriais da questão");
  const { metadata } = raw;
  confirm(
    raw.answer === "C" &&
      metadata.keyDisputed === false &&
      isRow(metadata.transcription) &&
      metadata.transcription.keyDisputed === true,
    "Editor mantém as duas flags de origem distintas",
  );
  const previous = await client.json(editor);

  const plan = await client.read(
    planSchema,
    "admin/export/plan?types=questions,lesson_studies",
  );
  const archives = [];

  for (const part of plan.parts) {
    const response = await client.call(part.url.slice(5));
    confirm(response.ok, "Volume obtido antes da alteração");
    const file = new FormData();
    file.append("file", await response.blob(), part.filename);
    archives.push(file);
  }

  const db = client.env.DB;
  await db.batch([
    db
      .prepare(`UPDATE questions SET metadata=json_remove(metadata,
      '$.keyDisputed','$.transcription.keyDisputed') WHERE id=?`)
      .bind(id),
    db.prepare("DELETE FROM lesson_studies WHERE source_key='orbita'"),
  ]);

  for (const file of archives) {
    await client.json("admin/import", "POST", file);
  }

  const restored = (await client.json(question)).question;
  confirm(isRow(restored) && restored.answer === raw.answer, "Letra restaurada");
  confirm(
    JSON.stringify(restored.metadata) === JSON.stringify(metadata),
    "Exportação nativa preserva as duas representações",
  );
  confirm(
    JSON.stringify(await client.json(editor)) === JSON.stringify(previous),
    "Referência histórica da aferição acompanha a restauração",
  );
}
