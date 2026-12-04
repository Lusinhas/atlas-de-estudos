import { adminImportReportDtoSchema } from "@atlas/core";
import { digest } from "../../src/runtime";
import { selection } from "../adaptations/archive";
import { type Client, confirm } from "../fixtures";
import { login } from "../fixtures/credentials";
import { seed } from "../study/fixture";
import { malformed } from "./validation";

export async function origins(client: Client) {
  await login(client);
  await seed(client);

  const db = client.env.DB;
  const query = db.prepare("SELECT content FROM lessons WHERE source_key=?");
  const raw = await query.bind("orbita").first<string>("content");
  confirm(raw, "Aula de origem");

  const first = await digest(JSON.stringify(JSON.parse(raw)));
  const second = await digest("[]");
  const edits = ["orbita", "ondas"].map((key) => ({
    sourceKey: key,
    before: "0".repeat(64),
    previous: "1".repeat(64),
    content: [{ type: "paragraph", text: "Revisão comum aos materiais históricos." }],
  }));
  const upload = async (bases: unknown, status: number) =>
    client.json("admin/import", "POST", await selection(edits, bases), status);

  await malformed(upload, first);
  await upload({ orbita: [first, second], ondas: [first] }, 409);
  confirm((await query.bind("orbita").first("content")) === raw, "Conflito atômico");

  const accepted = { orbita: [first], ondas: [first, second] };
  const result = adminImportReportDtoSchema.parse(await upload(accepted, 200));
  const replay = adminImportReportDtoSchema.parse(await upload(accepted, 200));

  confirm(result.report.updated.lessons === 2, "Origens reconhecidas por aula");
  confirm(replay.report.updated.lessons === 0, "Reimportação idempotente");

  await db
    .prepare("UPDATE lessons SET content=? WHERE source_key='orbita'")
    .bind(JSON.stringify([{ type: "paragraph", text: "Edição independente." }]))
    .run();
  await upload(accepted, 409);
}
