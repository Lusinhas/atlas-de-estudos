import { trainingListDtoSchema, trainingTrackDetailDtoSchema } from "@atlas/core";

import { type Client, confirm } from "../fixtures";
import { reviews } from "../pilots/schemas";
import { flag, placements } from "./flags";

export async function disputedPilots(client: Client, id: string, lesson: string) {
  const includes = async () => {
    const list = await client.read(reviews, "revisoes");

    return list.items.some((skill) => skill.questions.some((q) => q.id === id));
  };

  confirm(await includes(), "Questão elegível presente no catálogo de revisão");

  for (const [legacy, verified] of placements) {
    await flag(client, id, legacy, verified);
    confirm(!(await includes()), "Gabarito contestado fora das revisões");
    await client.json(`offline/${lesson}`, "GET", undefined, 404);
  }

  await flag(client, id, false, false);
  confirm(await includes(), "Remover a contestação restaura as revisões");
  await client.json(`offline/${lesson}`);
}

export async function disputedTraining(client: Client, id: string) {
  for (const [legacy, verified] of placements) {
    await flag(client, id, legacy, verified);
    const list = await client.read(trainingListDtoSchema, "treinos");
    const track = await client.read(trainingTrackDetailDtoSchema, "treinos/originais");
    const stage = track.stages[0];

    confirm(list.items[0]?.itemCount === 2, "Contagem de treino sem a contestada");
    confirm(stage?.items.length === 2 && track.track.itemCount === 2, "Etapa");
    confirm(
      stage.items.every((item) => item.question?.id !== id),
      "Demais itens",
    );
    await client.json(`questoes/${id}`);
  }

  await flag(client, id, false, false);
}
