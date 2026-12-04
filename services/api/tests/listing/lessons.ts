import { lessonListDtoSchema } from "@atlas/core";

import { type Client, confirm } from "../fixtures";
import { notes } from "../notes";
import { courses } from "../public/seed";

export async function lessons(client: Client) {
  await courses(client);
  const list = () => client.read(lessonListDtoSchema, "aulas?curso=fisica&porPagina=1");
  const { total, items, facets } = await list();

  confirm(total === 1 && facets.courses[0]?.count === 1, "Aula e faceta publicadas");
  const [first] = items;
  confirm(first, "Aula visível na primeira página");

  const path = `admin/lessons/${first.id}`;
  await client.json(path, "PATCH", { publishedAt: "2099-01-01T00:00:00.000Z" });
  const scheduled = await list();

  confirm(scheduled.total === 0 && !scheduled.items.length, "Publicação agendada");
  confirm(
    !scheduled.facets.courses.length && !scheduled.facets.kinds.length,
    "Facetas ocultas",
  );

  await client.json(path, "PATCH", { publishedAt: "2020-01-01T00:00:00.000Z" });
  const restored = await list();

  confirm(restored.items[0]?.id === first.id, "Aula publicada novamente");
  confirm(restored.facets.areas[0]?.count === 1, "Área da aula publicada");

  await notes(client, first.id);
}
