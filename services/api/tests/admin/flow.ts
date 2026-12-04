import { adminImportReportDtoSchema, essayDetailDtoSchema } from "@atlas/core";
import { type Client, confirm, origin } from "../fixtures";
import { login } from "../fixtures/credentials";
import { essayResponse } from "../fixtures/schemas";
import { mediaKeys } from "../media";
import { reviewed } from "../transcriptions/mark";
import { media } from "./media";
import { questions } from "./records";

export async function administration(client: Client) {
  await client.json("admin/me", "GET", undefined, 401);
  const csrf = await login(client);

  const essay = {
    metadata: reviewed,
    slug: "luz-urbana",
    sourceKey: "iluminacao",
    title: "Luz urbana",
    year: 2025,
    theme: "Cidades",
    context: [{ type: "paragraph", text: "Iluminação na rua" }],
  };
  const { essay: saved } = await client.read(
    essayResponse,
    "admin/essays",
    "POST",
    essay,
    201,
  );
  const path = `admin/essays/${saved.id}`;

  client.headers.set("origin", "https://terceiro.example");
  await client.json(path, "DELETE", undefined, 403);
  client.headers.set("origin", origin);
  client.headers.delete("x-csrf-token");
  await client.json(path, "DELETE", undefined, 403);
  client.headers.set("x-csrf-token", csrf);

  const { essay: changed } = await client.read(essayResponse, path, "PATCH", {
    theme: "Espaços públicos",
    metadata: reviewed,
  });
  confirm(
    changed.title === essay.title && changed.theme === "Espaços públicos",
    "Edição parcial",
  );
  const exported = await client.call("admin/export?types=essays");
  confirm(exported.status === 200, "Exportação do pacote");
  const archive = await exported.blob();

  await client.json(path, "DELETE");
  const form = new FormData();
  form.append("file", archive, "atlas.tar.gz");
  const { report } = await client.read(
    adminImportReportDtoSchema,
    "admin/import",
    "POST",
    form,
  );
  confirm(report.created.essays === 1, "Importação transacional de redação");

  const restored = await client.read(essayDetailDtoSchema, "redacoes/luz-urbana");
  confirm(restored.essay.theme === changed.theme, "Restauração das alterações");

  await questions(client);
  await media(client);
  await mediaKeys(client);
  await client.json("admin/logout", "POST");
  await client.json("admin/me", "GET", undefined, 401);
}
