import { screens } from "~/appearance/visual/cases";
import type { StateCase } from ".";

const contents = 'main nav[aria-label="Sumário da aula"]';
export const notes = 'main details:has(> summary:has-text("Minhas anotações"))';
const resolution = 'main details:has(> summary:has-text("Ver resolução"))';
const draft = "Conferir a proporção entre as duas grandezas.";
const reasoning = 'main details:has(> summary:has-text("Conferir o raciocínio"))';

export const tableOfContents: StateCase = {
  name: "leitura-sumario",
  path: screens.leitura,
  steps: [{ method: "click", target: 'main button:text-is("Sumário")' }],
  state: `${contents}:popover-open`,
  regions: [{ name: "sumario", target: contents }],
};

export const readingStates: StateCase[] = [
  tableOfContents,
  {
    name: "leitura-anotacoes",
    path: screens.leitura,
    before: `${notes}:not([open])`,
    steps: [{ method: "click", target: `${notes} > summary` }],
    state: `${notes}[open]`,
    regions: [{ name: "painel", target: notes }],
  },
  {
    name: "leitura-rapida-bloqueada",
    path: screens.rapida,
    steps: [],
    state: 'main h2:text-is("Liberar a Aula rápida")',
    regions: [
      {
        name: "bloqueio",
        target: 'main section:has(> div > h2:text-is("Liberar a Aula rápida"))',
      },
    ],
  },
  {
    name: "exemplo-resolucao-aberta",
    path: screens.exemplos,
    before: `${resolution}:not([open]) >> nth=0`,
    steps: [
      {
        method: "click",
        target: `${resolution} >> nth=0 >> summary`,
      },
    ],
    state: `${resolution}[open]`,
    regions: [
      {
        name: "resolucao",
        target: `${resolution}[open]`,
      },
    ],
  },
  {
    name: "exercicio-raciocinio-aberto",
    path: screens.exercicios,
    steps: [
      {
        method: "click",
        target: `${reasoning} >> nth=0 >> summary`,
      },
    ],
    state: `${reasoning}[open]`,
    regions: [
      {
        name: "raciocinio",
        target: `${reasoning}[open]`,
      },
    ],
  },
  {
    name: "leitura-anotacao-reaberta",
    path: screens.leitura,
    local: true,
    steps: [
      { method: "click", target: `${notes} > summary` },
      { method: "fill", target: `${notes} textarea`, value: draft },
      { method: "click", target: `${notes} button:has-text("Salvar anotação")` },
      {
        method: "wait",
        target: {
          reference: '[role="status"]:has-text("Alterações salvas no caderno.")',
          candidate: '[role="status"]:has-text("Anotação salva.")',
        },
      },
      { method: "reload" },
      { method: "click", target: `${notes} > summary` },
      { method: "value", target: `${notes} textarea`, value: draft },
    ],
    state: `${notes}[open] textarea`,
    regions: [{ name: "nota-recuperada", target: `${notes} textarea` }],
  },
];
