import { lessonDetailDtoSchema } from "@atlas/core";
import type { Client } from "../fixtures";
import { confirm } from "../fixtures";
import { lessonKey } from "../pilots/fixture";
import { download } from "../pilots/schemas";

const formula = "\\((x-r)^{2}\\)";
const table = {
  type: "table",
  headers: ["Fator presente", "Multiplicidade exata", "Efeito perto de r"],
  rows: [["(x−r)²", "2", "Toca e fica no mesmo lado"]],
  columnWidths: [2, 1, 3],
};
const grouped = {
  type: "subitems",
  activity: { kind: "exercise", id: "fator", title: "Estude o fator" },
  items: [
    { label: "a", blocks: [{ ...table, caption: "(x−r)²", headers: [formula] }] },
  ],
};

export async function tables(client: Client, id: string) {
  const stored = JSON.stringify([table, grouped]);
  const db = client.env.DB;
  const guided = {
    title: "Fatores",
    definition: "Examine a raiz.",
    invite: "Compare as linhas.",
    refs: [],
    steps: [{ label: "Quadrado", rows: [["(x−r)²", formula]], explanation: "Leia." }],
  };

  await db.batch([
    db.prepare("UPDATE lessons SET content=? WHERE id=?").bind(stored, id),
    db
      .prepare(
        "UPDATE lesson_studies SET document=json_set(document,'$.guided',json(?)) WHERE source_key=?",
      )
      .bind(JSON.stringify(guided), lessonKey),
  ]);

  const path = "aulas/matematica/fracoes-como-medida-e-reparticao";
  const detail = await client.read(lessonDetailDtoSchema, path);
  const packet = await client.read(download, `offline/${id}`);

  for (const data of [detail, packet.lesson]) {
    const [main, group] = data.lesson.content;
    confirm(main?.type === "table" && main.rows[0]?.[0] === formula, "Célula antiga");
    confirm(main.headers[0] === "Fator presente", "Cabeçalho editorial preservado");
    confirm(main.columnWidths?.[1] === 1, "Proporções preservadas");
    confirm(group?.type === "subitems" && group.activity?.id === "fator", "Atividade");
    const nested = group.items[0]?.blocks[0];
    confirm(nested?.type === "table" && nested.caption === formula, "Legenda aninhada");
    confirm(nested.headers[0] === formula, "LaTeX existente preservado");
    const row = data.study?.guided?.steps[0]?.rows[0];
    confirm(row?.[0] === formula && row[1] === formula, "Par do estudo guiado");
  }

  const raw = await db
    .prepare("SELECT content FROM lessons WHERE id=?")
    .bind(id)
    .first<string>("content");
  confirm(raw === stored, "Dados persistidos preservados após as duas leituras");
}
