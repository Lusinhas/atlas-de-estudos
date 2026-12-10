import { expect, type Locator, type Page } from "@playwright/test";
import { lesson } from "~/platform/fixtures";
import type { test } from "~/platform/hosting/site";

type Site = Parameters<Parameters<typeof test>[2]>[0]["site"];

export const atlas = "https://atlasescolar.ibge.gov.br/";
export const address = "/aulas/matematica/unidades";
const inpe = "https://www.gov.br/inpe/pt-br";
const content = [
  { type: "heading", level: 2, text: "Escala do desenho" },
  { type: "paragraph", text: "Um centímetro representa dez metros." },
  { type: "source", text: "IBGE · Atlas escolar · Escalas cartográficas", url: atlas },
  { type: "heading", level: 2, text: "Em resumo" },
  { type: "paragraph", text: "A escala liga o desenho ao terreno." },
  { type: "source", text: "IBGE · Atlas escolar · Escalas cartográficas", url: atlas },
  { type: "source", text: "INPE · Sensoriamento remoto", url: inpe },
];

export async function publish(site: Site) {
  const db = await site.host.getD1Database("DB", "atlas-backend");

  await db
    .prepare("UPDATE lessons SET content = ? WHERE id = ?")
    .bind(JSON.stringify(content), lesson)
    .run();
}

export async function watchTransition(sources: Locator) {
  await sources.evaluate((details) => {
    details.addEventListener("transitionrun", (event) => {
      if (
        event instanceof TransitionEvent &&
        event.propertyName === "--panel-opacity"
      ) {
        const state = details.hasAttribute("open") ? "opening" : "closing";
        details.setAttribute("data-test-transition", state);
      }
    });
  });
}

export async function expectBelow(page: Page, panel: Locator, sources: Locator) {
  const sequence = page.getByRole("navigation", { name: "Sequência de estudo" });
  const [stage, box, next] = await Promise.all(
    [panel, sources, sequence].map((part) => part.boundingBox()),
  );

  if (!stage || !box || !next) {
    throw new Error("O painel, as fontes e a sequência precisam estar na página.");
  }

  expect(box.y).toBeGreaterThanOrEqual(stage.y + stage.height);
  expect(next.y).toBeGreaterThanOrEqual(box.y + box.height);
  expect(Math.round(box.x)).toBe(Math.round(stage.x));
  expect(Math.round(box.width)).toBe(Math.round(stage.width));
}
