import { expect } from "@playwright/test";
import { screens } from "~/appearance/visual/cases";
import type { StateCase } from ".";

const filters = 'main details:has(> summary:has-text("Mais filtros"))';
const explanation = 'main details:has(> summary:has-text("Resolução do Atlas"))';
const comments = 'main details:has(> summary:has-text("Comentários"))';
const protection =
  'main details:has(> summary:has-text("Como a sincronização protege meu caderno?"))';

const education = 'main form:has(select[name="curso"])';
const stageHeading = 'main h2:has-text("Porcentagens, potências e notação científica")';
const stage = `${screens.matematica}?etapa=matematica-porcentagens-potencias-e-notacao-cientifica`;
const lessonLink = 'main li a[href^="/aulas/matematica/"]';

const readingRow = `a[href="${screens.leitura}"]`;
const readingStage = `main details:has(li > ${readingRow})`;
const courseRow = `${readingStage} li > ${readingRow}`;

export const catalogStates: StateCase[] = [
  ...(["hover", "keyboard-focus", "hold"] as const).map(
    (method): StateCase => ({
      name: `curso-linha-da-aula-${method}`,
      path: screens.curso,
      only: method === "keyboard-focus" ? undefined : "desktop",
      steps: [
        { method: "open", target: readingStage },
        { method, target: courseRow },
      ],
      state: courseRow,
      regions: [
        { name: "linha", target: courseRow },
        { name: "numero", target: `${courseRow} > :first-child` },
        { name: "titulo", target: `${courseRow} > strong` },
        ...(method === "keyboard-focus"
          ? []
          : [{ name: "ler-aula", target: `${courseRow} > :last-child` }]),
      ],
    }),
  ),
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
    state: stageHeading,
    async verify(page) {
      await expect(
        page.getByRole("progressbar", { name: /^Seu progresso(?: |$)/ }),
      ).toBeVisible();
      await expect(page.getByRole("combobox", { name: "Escolher etapa" })).toHaveValue(
        stage,
      );
      const lesson = page.locator(lessonLink).first();
      const row = lesson.locator("xpath=ancestor::li[1]");
      const complete = row.getByRole("button", { name: /^Concluir: Ler aula(?: |$)/ });
      await expect(lesson).toBeVisible();
      await expect(complete).toHaveAttribute("aria-pressed", "false");
    },
    regions: [{ name: "etapa", target: stageHeading }],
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
