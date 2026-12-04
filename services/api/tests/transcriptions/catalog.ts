import {
  examDetailDtoSchema,
  questionDetailDtoSchema,
  questionListDtoSchema,
  trainingListDtoSchema,
  trainingTrackDetailDtoSchema,
} from "@atlas/core";
import { disputedTraining } from "../disputes";
import { type Client, confirm } from "../fixtures";
import type { Sample } from "./seed";

export async function catalog(client: Client, sample: Sample) {
  const page = await client.read(questionListDtoSchema, "questoes");
  confirm(
    page.total === 2 && page.facets.years[0]?.questionCount === 2,
    "Só aprovadas",
  );
  const hidden = await client.read(questionListDtoSchema, "questoes?busca=sigiloso");
  confirm(hidden.total === 0, "FTS não expõe a transcrição pendente");
  const exam = await client.read(examDetailDtoSchema, `provas/${sample.exam}`);
  confirm(
    exam.exam.questionCount === 2 && exam.questions.total === 2,
    "Caderno e contagem",
  );
  const first = await client.read(questionDetailDtoSchema, `questoes/${sample.ids[0]}`);
  confirm(first.nextQuestionId === sample.ids[2], "Próxima pula o registro pendente");

  for (const url of [
    `questoes/${sample.ids[1]}`,
    `redacoes/${sample.essays[1]}`,
    "redacoes/oficina-pendente",
  ]) {
    const result = await client.json(url, "GET", undefined, 409);
    const text = JSON.stringify(result);
    confirm(
      text.includes("PENDING_TRANSCRIPTION") && !text.includes("marcador"),
      "Pendência sem conteúdo",
    );
  }

  const track = await client.read(trainingTrackDetailDtoSchema, "treinos/originais");
  const tracks = await client.read(trainingListDtoSchema, "treinos");
  confirm(
    track.track.itemCount === 3 && track.stages[0]?.items.length === 3,
    "Atividades publicadas",
  );
  confirm(tracks.items[0]?.itemCount === 3, "Contagem de atividades na lista");
  await disputedTraining(client, first.id);

  const essays = await client.json("redacoes");
  confirm(essays.total === 1, "Somente proposta conferida");
  await client.json(`questoes/${crypto.randomUUID()}`, "GET", undefined, 404);
}
