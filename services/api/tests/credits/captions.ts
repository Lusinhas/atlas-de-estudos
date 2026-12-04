import { questionDetailDtoSchema } from "@atlas/core";
import { type Client, confirm } from "../fixtures";
import { download } from "../pilots/schemas";

const key = "figuras/movimento.webp";
const description = "Deslocamento vertical";
const note = "Criação da equipe de fotografia, UFU 2025";

export async function captions(client: Client, lesson: string, id: string) {
  const { env } = client;
  const asset = crypto.randomUUID();
  const caption = `${description} · UFU 2025`;
  const figure = {
    type: "figure",
    layout: "wide",
    label: "UFU 2025",
    asset: { key, alt: "Eixos do gráfico", caption, credit: note },
  };
  const grouped = { type: "subitems", items: [{ label: "a", blocks: [figure] }] };
  const nested = JSON.stringify([grouped]);

  await env.DB.batch([
    env.DB.prepare(
      "INSERT INTO assets(id,key,bucket,mime,alt,caption,credit,created_at) VALUES(?,?,'media','image/webp','Eixos do gráfico',?,?,?)",
    ).bind(asset, key, caption, note, "2024-03-04T00:00:00Z"),
    env.DB.prepare("UPDATE questions SET context=? WHERE id=?").bind(nested, id),
    env.DB.prepare("UPDATE question_choices SET asset_id=? WHERE question_id=?").bind(
      asset,
      id,
    ),
    env.DB.prepare("UPDATE question_solutions SET parts=? WHERE question_id=?").bind(
      JSON.stringify([{ label: "a", blocks: [figure] }]),
      id,
    ),
  ]);

  const detail = await client.read(questionDetailDtoSchema, `questoes/${id}`);
  const packet = await client.read(download, `offline/${lesson}`);
  const local = packet.questions.find((q) => q.id === id);
  confirm(local, "Questão com figura no pacote");

  for (const item of [detail, local]) {
    const embedded = item.context?.[0];
    const nested = embedded?.type === "subitems" && embedded.items[0]?.blocks[0];
    confirm(nested && nested.type === "figure" && !nested.label, "Rótulo do bloco");
    confirm(nested.asset.caption === description, "Legenda da referência embutida");
    confirm(nested.asset.credit === note, "Crédito autoral preservado");
    const solution = item.solution?.parts[0]?.blocks[0];
    confirm(solution?.type === "figure" && !solution.label, "Figura da resolução");
    confirm(item.assets[0]?.caption === description, "Legenda do ativo da questão");
    confirm(item.choices[0]?.asset?.caption === description, "Imagem da alternativa");
  }

  const edited = await client.json(`admin/questions/${id}`);
  confirm(JSON.stringify(edited).includes(caption), "Legenda íntegra na edição");
  const saved = await env.DB.prepare("SELECT context FROM questions WHERE id=?")
    .bind(id)
    .first<string>("context");
  confirm(saved === JSON.stringify([grouped]), "Contexto bruto preservado");
}
