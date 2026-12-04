import { changes } from "../../src/admin/transfer/edits/changes";
import { commit } from "../../src/admin/transfer/edits/storage";
import { digest, Failure } from "../../src/runtime";
import { type Client, confirm, origin } from "../fixtures";

export async function conflict(client: Client) {
  const db = client.env.DB;
  const text = await db
    .prepare("SELECT content FROM lessons WHERE source_key='orbitas'")
    .first<string>("content");
  confirm(text, "Aula atual");
  const before = await digest(JSON.stringify(JSON.parse(text)));
  const edit = {
    sourceKey: "orbitas",
    before,
    content: [{ type: "paragraph", text: "Bacia" }],
    search: "Bacia",
  };
  const selected = await changes(db, [edit]);
  const request = new Request(origin);

  await db
    .prepare("UPDATE lessons SET subtitle='Outra revisão' WHERE source_key='orbitas'")
    .run();
  const user = await db
    .prepare("SELECT id FROM admin_users LIMIT 1")
    .first<string>("id");
  confirm(user, "Sessão autenticada");
  let error: unknown;

  try {
    await commit(
      { env: client.env, path: [], query: new URLSearchParams(), request },
      user,
      selected,
      [],
    );
  } catch (caught) {
    error = caught;
  }

  confirm(
    error instanceof Failure && error.status === 409,
    "Revisão concorrente protegida",
  );
  const kept = await db
    .prepare("SELECT content FROM lessons WHERE source_key='orbitas'")
    .first<string>("content");
  confirm(kept === text, "A escrita concorrente sobrevive ao rollback");
}
