import { questionListDtoSchema } from "@atlas/core";
import { type Client, confirm } from "../fixtures";
import { previews } from "./previews";
import { legacy, location, seed } from "./seed";

export async function presentation(client: Client) {
  const records = await seed(client);
  const list = () => client.read(questionListDtoSchema, "questoes");
  const { facets } = await list();
  const phases = new Map(facets.phases.map(({ value, count }) => [value, count]));

  confirm(phases.size === 4, "As facetas excluem modalidade e local de aplicação");
  confirm(phases.get("1º dia") === 2 && phases.get("2º dia") === 1, "Dias do Enem");
  confirm(phases.get("2ª fase") === 1, "O dia interno da fase continua no caderno");
  confirm(phases.get("Avaliação de portfólio") === 1, "Fase editorial própria");

  const old = [
    [legacy, 1],
    [location, 1],
    ["Vagas Remanescentes", 1],
  ] as const;

  for (const [phase, count] of [...phases, ...old]) {
    const query = "fases=" + encodeURIComponent(String(phase));
    const questions = await client.read(questionListDtoSchema, "questoes?" + query);
    const exams = await client.json("provas?" + query);

    confirm(questions.total === count && exams.total === count, `Filtro ${phase}`);
  }

  await previews(client, records);
}
