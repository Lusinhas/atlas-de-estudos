import { lessonDetailDtoSchema } from "@atlas/core";

import { type Client, confirm } from "../fixtures";

type Source = { sourceKey: string; focus: string; prompt: string };

export async function curated(client: Client, key: string, source: Source) {
  const study = "aulas/fisica/orbitas";
  const items = Array.from({ length: 10 }, (_, index) => ({
    sourceId: source.sourceKey,
    sourceKey: source.sourceKey,
    focus: "Leitura da curva",
    prompt: `Compare as duas posições no instante ${index + 1}.`,
    method: "Leia a posição antes de comparar.",
    steps: ["Identifique os dois valores no gráfico."],
    answer: "O primeiro ponto fica à direita.",
  }));

  await client.env.DB.prepare(
    `UPDATE lesson_studies SET document=json_set(
      json_remove(document,'$.bankExamplesRevised','$.bankExamples'),
      '$.adaptations',json(?)) WHERE source_key=?`,
  )
    .bind(JSON.stringify(items), key)
    .run();

  const raw = await client.json(study);
  const examples = lessonDetailDtoSchema.parse(raw).study?.examples;
  confirm(examples?.length === 10, "A seleção da aula substitui o catálogo anterior");
  confirm(
    examples.every((item, index) => item.prompt === items[index]?.prompt),
    "Cada variação da mesma origem está disponível na ordem prevista",
  );
  confirm(!JSON.stringify(raw).includes('"adaptations":'), "Coleção privada da carga");

  await client.env.DB.prepare(
    `UPDATE lesson_studies SET document=json_set(document,
      '$.bankExamplesRevised',json('true'),'$.bankExamples',json(?))
      WHERE source_key=?`,
  )
    .bind(JSON.stringify([{ sourceKey: source.sourceKey, focus: source.focus }]), key)
    .run();

  const edited = (await client.read(lessonDetailDtoSchema, study)).study?.examples;
  confirm(
    edited?.length === 1 && edited[0]?.prompt === source.prompt,
    "O foco escolhido pelo editor ainda pode recuperar a adaptação anterior",
  );
}
