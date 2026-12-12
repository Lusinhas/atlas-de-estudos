import { expect, type Locator } from "@playwright/test";
import { publishOtherCourse } from "~/features/study/support/lessons";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

test("no celular estreito, o título da aula fica inteiro e os minutos descem", async ({
  page,
  site,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(`${site.origin}/aulas/matematica`);
  const list = page.getByRole("list", { name: "Aulas da sequência" });
  const title = list.getByText("Unidades do desenho", { exact: true });
  const minutes = list.locator(".st-row .meta").first();

  await expect(title).toBeVisible();
  expect(await lines(title)).toBeLessThanOrEqual(2);
  expect(await clipped(title)).toBe(false);
  expect(await below(minutes, title)).toBe(true);
});

test("o resumo da etapa aberta fica no topo e recolhe sem perder o lugar", async ({
  page,
  site,
}) => {
  await page.setViewportSize({ width: 390, height: 480 });
  await page.goto(`${site.origin}/aulas/matematica`);
  const unit = page.locator(".st-directory[open]").first();
  const id = await unit.getAttribute("id");
  const summary = page.locator(`[id="${id}"] > summary`);

  await page.addStyleTag({ content: "main { padding-bottom: 150vh }" });
  await expect(summary).toBeVisible();
  await unit.evaluate((node) => scrollBy(0, node.getBoundingClientRect().top + 40));
  expect(await top(summary)).toBeCloseTo(0, 0);

  await summary.click();
  await expect(page.locator(`[id="${id}"]`)).not.toHaveAttribute("open");
  expect(await top(summary)).toBeCloseTo(0, 0);
  await expect(summary).toBeInViewport();
});

function lines(target: Locator) {
  return target.evaluate((node) => {
    const height = node.getBoundingClientRect().height;
    const line = Number.parseFloat(getComputedStyle(node).lineHeight);

    return Math.round(height / line);
  });
}

function clipped(target: Locator) {
  return target.evaluate((node) => {
    const overflowsDown = node.scrollHeight > node.clientHeight + 1;
    const overflowsSide = node.scrollWidth > node.clientWidth + 1;

    return overflowsDown || overflowsSide;
  });
}

async function below(target: Locator, reference: Locator) {
  const box = await target.boundingBox();
  const above = await reference.boundingBox();

  return Boolean(box && above && box.y >= above.y + above.height);
}

function top(target: Locator) {
  return target.evaluate((node) => node.getBoundingClientRect().top);
}

test("a unidade mostra o progresso e permite ler toda a descrição da aula", async ({
  page,
  site,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const text = "Compare as posições do trem e do observador. ".repeat(4).trim();
  await publishOtherCourse(site);
  await db
    .prepare("UPDATE lessons SET subtitle = ? WHERE id = 'cinematica'")
    .bind(text)
    .run();
  await enrol(page, site);
  await page.goto(`${site.origin}/aulas/fisica`);

  const units = page.getByRole("region", { name: "Unidades do curso" });
  const summary = units.locator("summary");
  const description = units.getByText(text, { exact: true });

  await expect(summary).toHaveAccessibleDescription("0/1 concluídas");
  await expect(summary.locator("progress")).toHaveAttribute("value", "0");
  await expect(description).toBeVisible();
  expect(await clipped(description)).toBe(false);
  expect(await lines(description)).toBeGreaterThan(1);
});
