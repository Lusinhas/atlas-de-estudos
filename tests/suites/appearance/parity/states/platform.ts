import { screens } from "~/appearance/visual/cases";
import type { StateCase } from ".";

const faq = 'main details:has(> summary:has-text("Preciso criar uma conta"))';
const tools = 'main nav[aria-label="Ferramentas do caderno"]';
const saved = "main select";
const sheet = { reference: ".journalPaper", candidate: ".note-sheet" };
const search = 'header button[aria-label="Buscar no acervo"]';
const archive = 'main form:has(input[name="anos"])';
const query = 'main input[name="busca"]';

export const platformStates: StateCase[] = [
  {
    name: "inicio-pergunta-aberta",
    path: screens.inicio,
    restricted: true,
    steps: [{ method: "click", target: `${faq} > summary` }],
    state: `${faq}[open]`,
    regions: [{ name: "pergunta", target: faq }],
  },
  {
    name: "provas-filtro-preenchido",
    path: screens.provas,
    steps: [
      { method: "fill", target: `${archive} input[name="busca"]`, value: "Fuvest" },
      { method: "fill", target: `${archive} input[name="anos"]`, value: "2027" },
    ],
    state: `${archive} input[name="anos"]`,
    regions: [
      { name: "pesquisa", target: `${archive} input[name="busca"]` },
      { name: "ano", target: `${archive} input[name="anos"]` },
      { name: "buscar", target: `${archive} button[type="submit"]` },
    ],
  },
  {
    name: "busca-campo-focado",
    path: screens.vazia,
    steps: [{ method: "focus", target: query }],
    state: `${query}:focus`,
    regions: [{ name: "campo", target: query }],
  },
  {
    name: "caderno-link-leitura",
    path: screens.caderno,
    steps: [{ method: "focus", target: `${tools} a[href="/caderno/sem-rede"]` }],
    state: `${tools} a[href="/caderno/sem-rede"]:focus`,
    regions: [{ name: "ferramentas", target: tools }],
  },
  {
    name: "leituras-escolha-focada",
    path: screens.leituras,
    steps: [{ method: "focus", target: saved }],
    state: `${saved}:focus`,
    regions: [{ name: "selecao", target: saved }],
  },
  {
    name: "inicio-link-busca-hover",
    path: screens.inicio,
    only: "desktop",
    steps: [{ method: "hover", target: search }],
    state: `${search}:hover`,
    regions: [{ name: "atalho", target: search }],
  },
  {
    name: "inicio-cartaz-hover",
    path: screens.inicio,
    only: "desktop",
    motion: "no-preference",
    steps: [{ method: "hover", target: ".poster" }],
    state: ".poster:hover",
    regions: [{ name: "cartaz", target: ".poster" }],
  },
  {
    name: "inicio-ficha-hover",
    path: screens.inicio,
    only: "desktop",
    motion: "no-preference",
    steps: [{ method: "hover", target: sheet }],
    state: {
      reference: `${sheet.reference}:hover`,
      candidate: `${sheet.candidate}:hover`,
    },
    regions: [{ name: "ficha", target: sheet }],
  },
  {
    name: "repertorio-ficha-aberta",
    path: screens.repertorios,
    steps: [{ method: "click", target: 'main summary:has-text("A Carta de Ottawa")' }],
    state: 'main details[open]:has(> summary:has-text("A Carta de Ottawa"))',
    regions: [
      {
        name: "ficha",
        target: 'main details[open]:has(> summary:has-text("A Carta de Ottawa"))',
      },
    ],
  },
];
