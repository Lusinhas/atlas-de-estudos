import { lessonAssessmentDtoSchema } from "@atlas/core";
import { disputedAssessment } from "../disputes";
import { type Client, confirm } from "../fixtures";
import { setup, unpublished } from "./access";
import { legacy, material } from "./fixture";
import { grading, invalidAnswers } from "./grading";

export async function assessments(client: Client) {
  const { id, question } = await material(client);
  const path = `afericoes/${id}`;

  await client.json(path, "GET", undefined, 404);
  await setup(client, id);

  const response = await client.call(path);
  const raw = await response.json();
  const form = lessonAssessmentDtoSchema.parse(raw);

  confirm(response.headers.get("cache-control") === "no-store", "Resposta privada");
  confirm(JSON.stringify(raw) === JSON.stringify(form), "GET não expõe gabaritos");
  const item = form.items[0];

  confirm(item && "questionId" in item && item.questionId === question, "Questão real");
  confirm(item.choices.map((c) => c.letter).join("") === "ACD", "Letras da edição");

  const reading = await client.json("aulas/fisica/orbitas");
  confirm(!JSON.stringify(reading.study).includes('"assessment'), "Suplemento público");

  await grading(client, form);
  await invalidAnswers(client, form);
  await disputedAssessment(client, form, question);

  await client.env.DB.prepare("UPDATE questions SET answer='D' WHERE id=?")
    .bind(question)
    .run();
  const answers = form.items.map(({ id }) => ({ id, choice: "A" }));

  await client.json(path, "POST", { version: form.version, answers }, 409);
  await unpublished(client);
  await legacy(client, id, question);
}
