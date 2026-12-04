import { lessonDetailDtoSchema, searchResultDtoSchema } from "@atlas/core";

import keywords from "../../resources/keywords.json";
import { isRow } from "../../src/runtime";
import { type Client, confirm } from "../fixtures";

const key = "ampliacao--toulmin-garantia-e-limites";
const keyword = { type: "paragraph", role: "note", text: keywords[key] };
const note = { type: "paragraph", role: "note", text: "A garantia liga dado e tese." };
const heading = { type: "heading", level: 2, text: "Aplicação" };
const content = [keyword, heading, note];

export async function notes(client: Client, id: string) {
  await client.env.DB.prepare(
    "UPDATE lessons SET source_key=?,content=?,search_text=? WHERE id=?",
  )
    .bind(key, JSON.stringify(content), keyword.text, id)
    .run();

  const detail = await client.read(lessonDetailDtoSchema, "aulas/fisica/orbitas");
  const [section, retained] = detail.lesson.content;

  confirm(detail.lesson.content.length === 2, "Somente a nota do índice foi omitida");
  confirm(section?.type === "heading" && section.id === "aula-secao-2", "Âncora");
  confirm(
    retained?.type === "paragraph" && retained.text === note.text,
    "Nota autoral",
  );

  const search = await client.read(searchResultDtoSchema, "busca?busca=Toulmin");
  const editor = await client.json(`admin/lessons/${id}`);

  confirm(
    search.lessons.some((hit) => hit.id === id),
    "Termos pesquisáveis",
  );
  confirm(isRow(editor.lesson), "Aula no editor");
  confirm(
    JSON.stringify(editor.lesson.content) === JSON.stringify(content),
    "Blocos completos e originais no editor",
  );
}
