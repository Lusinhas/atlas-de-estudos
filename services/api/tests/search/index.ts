import {
  questionListDtoSchema,
  type SearchResultDto,
  searchResultDtoSchema,
} from "@atlas/core";

import { type Client, confirm } from "../fixtures";
import { seed } from "./seed";

export { editorialSearch } from "./editorial";
export { visibility } from "./visibility";

type Lookup = (text: string, limit?: number) => Promise<SearchResultDto>;

export async function search(client: Client) {
  await seed(client);
  const get: Lookup = (text, limit = 12) =>
    client.read(
      searchResultDtoSchema,
      `busca?${new URLSearchParams({ busca: text, limite: String(limit) })}`,
    );
  const main = await get("unesp 2027", 1);

  confirm(main.intent === "questions", "Intenção de pesquisa");
  confirm(main.questions.length === 1, "Limite dos resultados");
  confirm(main.questions[0]?.exam.institution.slug === "unesp", "Banca da prova");
  confirm(
    main.essays.length === 1 && main.lessons.length === 1,
    "Categorias originais",
  );
  await references(get);
  await themes(get);
  await pages(client);
}

async function references(get: Lookup) {
  const numbers = await get("2027 UnEsP");

  confirm(numbers.questions.length === 2, "Ano antes da banca");
  confirm(
    numbers.questions.every((item) => item.exam.year === 2027),
    "Ano da prova",
  );
  confirm((await get("2027")).questions.length === 3, "Ano de todas as bancas");

  for (const text of ["Questão nº 42 UNESP 2027", "2027 Unesp Q42", "unesp 2027 42"]) {
    const found = await get(text);

    confirm(found.questions.length === 1, "Número de questão");
    confirm(found.questions[0]?.number === 42, "Número real da prova");
  }

  for (const text of ["2027 Santa Casa", "SANTA-CASA 2027"]) {
    const found = await get(text);

    confirm(
      found.questions[0]?.exam.institution.slug === "santa-casa",
      "Nome composto",
    );
  }

  for (const text of ["EC 2025", "escola CENTRAL 2025"]) {
    const found = await get(text);

    confirm(found.questions[0]?.exam.institution.slug === "ufu", "Nome e sigla reais");
  }
}

async function themes(get: Lookup) {
  const missing = await get("unesp 2099");
  const scoped = await get("unesp 2027 ecolog");
  const thematic = await get("coenzima Q10");

  confirm(
    missing.intent === "questions" && !missing.questions.length,
    "Edição ausente",
  );
  confirm(scoped.questions.length === 1, "Busca temática dentro da edição");
  confirm(
    scoped.questions[0]?.statementPreview.startsWith("Lagoa"),
    "Prefixo temático",
  );
  confirm(thematic.intent === undefined, "Pesquisa temática");
  confirm(thematic.questions[0]?.exam.institution.slug === "enem", "Termo temático");
}

async function pages(client: Client) {
  const page = (query: string) =>
    client.read(questionListDtoSchema, `questoes?busca=unesp+2027&${query}`);
  const result = await page("pagina=2&porPagina=1");

  confirm(result.total === 2 && result.items[0]?.number === 43, "Paginação da edição");
  confirm(!(await page("instituicoes=fuvest")).total, "Interseção de filtros");
  await client.json("busca?busca=unesp&limite=21", "GET", undefined, 400);
}
