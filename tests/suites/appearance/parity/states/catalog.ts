import { expect } from "@playwright/test";
import { screens } from "~/appearance/visual/cases";
import type { StateCase } from ".";

const filters = 'main details:has(> summary:has-text("Mais filtros"))';
const explanation = 'main details:has(> summary:has-text("Resolução do Atlas"))';
const comments = 'main details:has(> summary:has-text("Comentários"))';
const protection =
  'main details:has(> summary:has-text("Como a sincronização protege meu caderno?"))';

const education = 'main form:has(select[name="curso"])';
const stage = `${screens.matematica}?etapa=matematica-porcentagens-potencias-e-notacao-cientifica`;
const stageButton = 'main button[aria-label^="Concluir: Ler aula"]:visible >> nth=0';

export const catalogStates: StateCase[] = [
  {
    name: "treino-etapa-alterada",
    path: screens.matematica,
    destinations: [stage],
    steps: [
      {
        method: "select",
        target: "main select",
        value: "2. Porcentagens, potências e notação científica",
      },
    ],
    state: 'main h2:has-text("Porcentagens, potências e notação científica")',
    async verify(page) {
      await expect(
        page.getByRole("progressbar", { name: /^Seu progresso(?: |$)/ }),
      ).toBeVisible();
      await expect(page.getByRole("combobox", { name: "Escolher etapa" })).toHaveValue(
        stage,
      );
    },
    regions: [
      {
        name: "etapa",
        target: 'main h2:has-text("Porcentagens, potências e notação científica")',
      },
      { name: "acao", target: stageButton },
    ],
  },
  {
    name: "biblioteca-filtros-selecionados",
    path: screens.biblioteca,
    steps: [
      { method: "fill", target: `${education} input[name="busca"]`, value: "frações" },
      {
        method: "select",
        target: `${education} select[name="curso"]`,
        value: "Matemática",
      },
      {
        method: "select",
        target: {
          reference: 'main select[name="tipos"]',
          candidate: 'main select[name="formato"]',
        },
        value: "Aula base",
      },
    ],
    state: `${education} select[name="curso"]`,
    regions: [{ name: "filtros", target: education }],
  },
  {
    name: "questoes-filtros-abertos",
    path: screens.questoes,
    before: `${filters}:not([open])`,
    steps: [{ method: "click", target: `${filters} > summary` }],
    state: `${filters}[open]`,
    regions: [{ name: "filtros", target: filters }],
  },
  {
    name: "questao-resolucao-aberta",
    path: screens.questao,
    steps: [{ method: "click", target: `${explanation} > summary` }],
    state: `${explanation}[open]`,
    regions: [{ name: "solucao", target: explanation }],
  },
  {
    name: "modelo-comentarios-recolhidos",
    path: screens.modelo,
    before: `${comments}[open]`,
    steps: [{ method: "click", target: `${comments} > summary` }],
    state: `${comments}:not([open])`,
    regions: [{ name: "comentarios", target: comments }],
  },
  {
    name: "sincronizar-protecao-aberta",
    path: screens.aparelhos,
    before: `${protection}:not([open])`,
    steps: [{ method: "click", target: `${protection} > summary` }],
    state: `${protection}[open]`,
    regions: [{ name: "protecao", target: protection }],
  },
];
