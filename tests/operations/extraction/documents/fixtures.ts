import { join } from "node:path";
import { ambiguousPaper, optionPaper } from "./options";
import { paper } from "./paper";

export async function booklets(path: string) {
  await paper(path, "leituras", [
    [
      "Texto comum às questões 1 e 2.",
      "Questão 01",
      "Um sino anuncia a abertura da escola.",
      "(Fonte: Boletim da escola.)",
      "No texto, que som se ouve?",
      "(A) Sino.",
      "(B) Sino de outra escola.",
      "(C) Voz.",
      "(D) Flauta.",
      "Analise os versos para responder à",
      "questão 2.",
      "Pela porta aberta",
    ],
    [
      "entra a luz.",
      "Questão 02",
      "A tabela tem códigos (a) e (b).",
      "R02",
      "Amostra de algodão",
      "R02",
      "Outra amostra",
      "(c)",
      "Valor da coluna.",
      "(d)",
      "Outro valor.",
      "Onde entra a luz?",
      "(A) Pelo teto.",
      "(B) Pela porta.",
      "(C) Pela janela.",
      "(D) Pelo piso.",
    ],
  ]);
  await paper(path, "escritas", [
    [
      "F01",
      "Uma fonte repete oito pulsos por segundo.",
      "a) Calcule o período.",
      "Considere agora uma distância de quatro metros.",
      "b) Explique o percurso.",
      "H01",
      "Um texto narra uma mudança de costume.",
      "a) Identifique a mudança.",
      "b) Justifique a resposta com uma passagem.",
    ],
  ]);
  await paper(path, "numeros", [
    [
      "01. Qual é a soma dos lados?",
      "a) Dois.",
      "b) Quatro.",
      "c) Oito.",
      "02",
      "Qual é o dobro de sete?",
      "a) Sete.",
      "b) Doze.",
      "c) Quatorze.",
    ],
  ]);
  await paper(path, "soma", [
    [
      "Questão 01",
      "Some os valores das afirmações verdadeiras.",
      "01) A Terra é um planeta.",
      "02) A Lua é um planeta.",
      "04) O Sol é uma estrela.",
      "08) A Lua é uma estrela.",
      "16) A Terra é uma estrela.",
      "Questão 02",
      "Considere um quadrado.",
      "01) Tem três lados.",
      "02) Tem quatro vértices.",
      "04) Tem seis vértices.",
      "08) Tem cinco lados.",
      "16) Tem quatro lados.",
    ],
  ]);
  await paper(path, "chave", [["Questão Gabarito", "01 05", "02 18"]]);
  await optionPaper(path);
  await ambiguousPaper(path);
  const entries = [
    { id: "marcas", kind: "objective", key: "letras.pdf", expected: 2 },
    { id: "variantes", kind: "sum", key: "chave.pdf", catalog: "catalogo.ndjson" },
    { id: "soma", kind: "sum", key: "chave.pdf", expected: 2 },
    { id: "leituras", kind: "objective", expected: 2 },
    { id: "escritas", kind: "written" },
    { id: "numeros", kind: "objective", expected: 2 },
  ];
  const batch = entries.map((job) => ({
    ...job,
    columns: "one",
    pdf: `${job.id}.pdf`,
  }));
  await Bun.write(join(path, "lote.json"), JSON.stringify(batch));
}
