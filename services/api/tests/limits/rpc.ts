import { commit } from "../../src/admin/transfer/catalog/batch";
import { Failure } from "../../src/runtime";
import { type Client, confirm } from "../fixtures";

export async function packageLimit(client: Client) {
  const db = client.env.DB;
  const id = crypto.randomUUID();
  const first = db
    .prepare(`INSERT INTO institutions(id,slug,name,short_name,created_at)
    VALUES(?,'limite','Limite','LT','2026-01-01')`)
    .bind(id);
  const payload = "a".repeat(750_000);
  const entry = db.prepare("SELECT length(?) AS bytes").bind(payload);
  const writes = [first, ...Array<D1PreparedStatement>(46).fill(entry)];

  try {
    await commit(client.env, [], writes);
    throw new Error("O D1 aceitou um lote acima do limite.");
  } catch (error) {
    confirm(
      error instanceof Failure &&
        error.status === 413 &&
        error.code === "PACKAGE_LIMIT",
      "Erro de tamanho no transporte D1",
    );
    confirm(error.message.includes("volumes"), "Instrução de importação em volumes");
  }

  const saved = await db
    .prepare("SELECT id FROM institutions WHERE id=?")
    .bind(id)
    .first();

  confirm(!saved, "O lote rejeitado não grava sua primeira linha");
}
