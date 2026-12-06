import type { CatalogPage } from "~/appearance/catalog";
import { examResults } from "~/appearance/catalog/practice/exams";
import type { screens } from "~/appearance/visual/cases";

export type Screen = keyof typeof screens;
export type Region = CatalogPage["regions"][number];

const heading = { name: "titulo", selector: "main h1:visible" };
const introduction = { name: "introducao", selector: "main p:visible >> nth=0" };
const section = { name: "secao", selector: "main h2:visible >> nth=0" };
const chapter = {
  name: "titulo-capitulo",
  selector: "main article h2:visible >> nth=0",
};
const lessonMode = { name: "conteudo-do-modo", selector: "main h2:visible >> nth=1" };
const item = { name: "primeiro-item", selector: "main h3:visible >> nth=0" };

const homeTitle = [heading, { name: "apresentacao", selector: "main h1:visible + p" }];

export const publicHome: Region[] = [
  ...homeTitle,
  { name: "acoes-da-capa", selector: "main .welcome .actions" },
  { name: "capa", selector: "main .welcome" },
  { name: "navegacao", selector: 'nav[aria-label="Seções de estudo"]' },
  { name: "entrada", selector: 'header a[href="/?conta=entrar"]' },
  { name: "plataforma", selector: "main #plataforma > h2" },
  { name: "cartao-aulas", selector: 'main #plataforma article:has(a[href="/aulas"])' },
  {
    name: "cartao-provas",
    selector: 'main #plataforma article:has(a[href="/provas"])',
  },
  {
    name: "cartao-redacao",
    selector: 'main #plataforma article:has(a[href="/redacoes"])',
  },
  { name: "caderno", selector: "main .note-feature" },
  { name: "perguntas-frequentes", selector: "main .faq-items" },
];

export const permanent: Partial<Record<Screen, Region[]>> = {
  inicio: [
    ...homeTitle,
    {
      name: "navegacao-aulas",
      selector: 'nav[aria-label="Seções de estudo"] a[href="/aulas"]',
    },
  ],
  curso: [
    { name: "etapas", selector: "main h2:visible >> nth=0" },
    { name: "objetivo", selector: "main h1:visible + p" },
    { name: "primeira-etapa", selector: "main details summary:visible >> nth=0" },
  ],
  leitura: [
    chapter,
    { name: "orientacao", selector: "main article p:visible >> nth=0" },
  ],
};

export const content: Partial<Record<Screen, Region[]>> = {
  inicio: [section, item],
  biblioteca: [section, introduction],
  curso: [heading],
  leitura: [heading],
  exemplos: [lessonMode, item],
  rapida: [lessonMode],
  exercicios: [
    lessonMode,
    { name: "primeira-pratica", selector: "main h2:visible >> nth=2" },
  ],
  treinos: [heading, section],
  matematica: [heading, section],
  etapa: [section],
  estrategias: [section, item],
  estrategia: [heading, chapter],
  provas: [
    heading,
    examResults,
    {
      name: "banca-padrao",
      selector: 'main section[aria-labelledby="exam-boards"]',
      expected: "Todas",
      kind: "institution-link",
    },
  ],
  prova: [heading, section],
  questoes: [section, item],
  questao: [heading, section],
  redacoes: [section, item],
  proposta: [heading, section],
  modelos: [section, item],
  modelo: [heading, section],
  repertorios: [
    section,
    { name: "primeiro-repertorio", selector: "main details summary:visible >> nth=0" },
  ],
  oficina: [heading, section],
  caderno: [section, introduction],
  revisao: [section, introduction],
  leituras: [section, introduction],
  aparelhos: [section, introduction],
  busca: [section, item],
  historica: [section, item],
  vazia: [heading, introduction],
};
