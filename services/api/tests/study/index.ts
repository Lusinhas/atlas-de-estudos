import { lessonDetailDtoSchema } from "@atlas/core";

import { provenance } from "../adaptations/provenance";
import { type Client, confirm } from "../fixtures";
import { seed } from "./fixture";
import { figureKey } from "./material";
import { opening } from "./opening";
import { transition } from "./transition";

export async function study(client: Client) {
  const id = await seed(client);
  const read = () => client.read(lessonDetailDtoSchema, "aulas/fisica/orbitas");
  const detail = await read();
  const guide = detail.study;
  confirm(guide?.unit, "Conteúdo da aula aberta");
  const figure = detail.assets.find((asset) => asset.key === figureKey);
  confirm(
    figure && guide.formulaGuide?.example?.figure?.assetKey === figureKey,
    "A figura exclusiva do suplemento acompanha a aula",
  );
  const response = await client.call(figure.url.slice("/api/".length));
  confirm(
    response.ok && response.headers.get("Content-Type") === "image/png",
    "A figura da fórmula pode ser baixada",
  );
  const adapted = guide.examples[0];
  confirm(
    adapted?.prompt === "Compare os movimentos." && adapted.questionId === id,
    "A pergunta adaptada mantém um vínculo separado para a original",
  );
  confirm(
    adapted.answer === "O primeiro é mais rápido." && adapted.year === 2025,
    "Resolução da adaptação e edição da prova",
  );
  confirm(!guide.bankExamples?.length, "Sem exemplo do banco sem resolução elegível");
  confirm(guide.application?.questionId === id, "Aplicação na prova original");
  confirm(guide.application.title === "A órbita", "Prévia do enunciado original");
  confirm(guide.guided?.steps[0]?.rows[0]?.[1] === "2", "Tabela do estudo guiado");
  confirm(
    guide.formulaGuide?.symbols[0]?.[0] === "t_1,t_2" &&
      guide.formulaRelation?.terms[0]?.[0] === "T_0",
    "O nome do símbolo continua sendo TeX puro para a legenda matemática",
  );
  confirm(
    guide.formulaRelation?.tex === "f = \\frac{1}{T}" &&
      guide.formulaRelation.sources[0]?.[0] === "Atlas",
    "Equação da relação e sua fonte",
  );
  confirm(
    guide.fractionModel?.equivalent?.selected === 2 &&
      guide.formulaGuide?.example?.prompt ===
        "Quanto dura meio ciclo de oito segundos?" &&
      guide.formulaGuide.example.notes[0] === "Cada metade dura quatro segundos.",
    "Tira equivalente, enunciado e explicação da etapa",
  );
  confirm(
    guide.concept?.sections?.[0]?.title === "Contar ciclos" &&
      guide.concept.sections[1]?.text === "Compare os intervalos registrados.",
    "Títulos, ordem e texto integral das seções",
  );
  confirm(
    guide.unit.lessons.map((lesson) => lesson.slug).join(",") === "orbitas,ondas",
    "Sumário público",
  );
  confirm(guide.coursePosition === 1 && guide.courseTotal === 2, "Ordem de leitura");
  confirm(
    detail.previous === null && detail.next?.urlSlug === "ondas",
    "Próxima aula editorial",
  );

  await provenance(client, id);
  await client.env.DB.prepare("DELETE FROM questions WHERE id=?").bind(id).run();
  const deleted = await read();

  confirm(deleted.study?.application === null, "Questão removida da aplicação");
  confirm(deleted.study?.examples.length === 0, "Adaptação sem link inválido");
  await opening(client);
  await transition(client);
}
