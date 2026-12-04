import { lessonDetailDtoSchema } from "@atlas/core";
import { digest, isRow } from "../../src/runtime";
import { type Client, confirm } from "../fixtures";

const intro = { type: "heading", level: 2, text: "Primeira leitura" };
const topic = { type: "heading", level: 4, text: "Frequência" };
const lead = { type: "paragraph", role: "body", text: "Observe a boia." };
const body = { type: "paragraph", role: "body", text: "Conte duas oscilações." };
const path = "aulas/fisica/orbitas";

export async function opening(client: Client) {
  const db = client.env.DB;
  const keys = [
    ["heading", 2, intro.text],
    ["heading", 4, topic.text],
    ["paragraph", "body", lead.text],
    ["paragraph", "body", body.text],
  ];
  const order = [0, 2, 1, 3];
  const layout = {
    start: 0,
    before: await digest(JSON.stringify(keys)),
    after: await digest(JSON.stringify(order.map((i) => keys[i]))),
    order,
  };

  await db.batch([
    db
      .prepare("UPDATE lessons SET content=? WHERE source_key='orbita'")
      .bind(JSON.stringify([intro, topic, lead, body])),
    db
      .prepare(`UPDATE lesson_studies SET document=json_set(document,'$.layout',json(?))
      WHERE source_key='orbita'`)
      .bind(JSON.stringify(layout)),
  ]);

  const raw = await client.json(path);
  const detail = lessonDetailDtoSchema.parse(raw);
  const restored = detail.lesson.content[1];

  confirm(
    isRow(raw.study) && !("layout" in raw.study),
    "Metadados internos protegidos",
  );
  confirm(detail.study?.introduction?.end === 4, "Fim exclusivo da abertura");
  confirm(restored?.type === "paragraph" && restored.text === lead.text, "Introdução");
}
