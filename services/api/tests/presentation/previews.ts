import { examDetailDtoSchema, questionListDtoSchema } from "@atlas/core";
import { type Client, confirm } from "../fixtures";

export async function previews(
  client: Client,
  records: { id: string; question: string }[],
) {
  const question = await client.read(questionListDtoSchema, "questoes?busca=compassos");
  confirm(question.items.length === 1, "Título de indexação permanece pesquisável");
  confirm(question.items[0]?.statementPreview === "Escolha um modo.", "Prévia visível");
  const expected = [
    "Escolha um modo.",
    "Calcule a área. Compare as figuras.",
    "Questão 1",
  ];

  for (const [index, text] of expected.entries()) {
    const result = await client.read(
      examDetailDtoSchema,
      "provas/" + records[index]?.id,
    );

    confirm(result.questions.items[0]?.statementPreview === text, "Prévia do caderno");
  }
}
