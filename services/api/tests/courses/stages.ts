import {
  courseOutlineDtoSchema,
  lessonDetailDtoSchema,
  lessonListDtoSchema,
  trainingListDtoSchema,
  trainingTrackDetailDtoSchema,
} from "@atlas/core";

import { type Client, confirm } from "../fixtures";
import { CourseFixture } from "./fixture";

export async function stages(client: Client) {
  const course = new CourseFixture(client.env.DB, "espanhol");
  await course.open();
  await course.training();
  const first = await course.stage(
    "espanhol-ler-as-pistas-e-reconhecer-o-ponto-de-vista",
    12,
  );
  const last = await course.stage(
    "espanhol-reconhecer-contrastes-e-mudancas-de-sentido",
    14,
  );
  const opening = await course.lesson("contexto", {
    key: "ampliacao--espanhol-contexto",
  });
  const contrast = await course.lesson("contraste", {
    key: "ampliacao--espanhol-contraste",
  });
  const extra = await course.lesson("leitura-nova");
  const guide = await course.lesson("guia");
  await course.lesson("glossario");
  await course.link(opening);

  const original = await course.activity(last, opening);
  await course.activity(first, extra);
  const exercise = await course.activity(last, guide, "Exercício do Atlas");

  const outline = await client.read(courseOutlineDtoSchema, "cursos/espanhol");
  confirm(
    outline.stages[0]?.lessons.map((item) => item.id).join() ===
      [opening, extra].join(),
    "Leitura original recuperada na etapa certa e leitura nova preservada",
  );
  confirm(
    outline.stages[1]?.lessons[0]?.id === contrast && outline.complements.length === 2,
    "Leitura ausente recuperada e complementos sem duplicatas",
  );
  const facets = await client.read(lessonListDtoSchema, "aulas");
  confirm(facets.facets.courses[0]?.stageCount === 2, "Contagem de etapas no curso");

  const reader = await client.read(lessonDetailDtoSchema, "aulas/espanhol/contraste");
  confirm(
    reader.stage?.position === 1 && reader.previous?.id === extra && !reader.next,
    "Vizinhos entre etapas e fim do currículo",
  );
  const [a, b] = outline.complements;
  confirm(a && b, "Dois complementos publicados");
  const firstExtra = await client.read(
    lessonDetailDtoSchema,
    `aulas/espanhol/${a.urlSlug}`,
  );
  const lastExtra = await client.read(
    lessonDetailDtoSchema,
    `aulas/espanhol/${b.urlSlug}`,
  );
  confirm(
    !firstExtra.stage &&
      !firstExtra.previous &&
      firstExtra.next?.id === b.id &&
      lastExtra.previous?.id === a.id &&
      !lastExtra.next,
    "Sequência exclusiva dos complementos",
  );

  const training = await client.read(trainingTrackDetailDtoSchema, "treinos/espanhol");
  confirm(training.stages[0]?.items[0]?.id === original, "Progresso do item movido");
  confirm(
    training.stages[1]?.items.map((item) => item.id).join() ===
      [contrast, exercise].join(),
    "Nova atividade estável e exercício antigo preservado",
  );
  const list = await client.read(trainingListDtoSchema, "treinos");
  confirm(
    training.track.itemCount === 4 && list.items[0]?.itemCount === 4,
    "Contagem dos treinos",
  );
}
