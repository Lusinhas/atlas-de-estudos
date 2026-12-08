import { expect, type Locator, type Page } from "@playwright/test";
import { routes } from "~/features/rendering/routes";
import { enrol } from "~/features/study/support/student";
import { resolved } from "~/features/study/support/tokens";
import { test } from "~/platform/hosting/site";

test("o leitor mantém a resolução, as seções da trilha e as anotações da conta", async ({
  page,
  hasTouch,
  site,
}) => {
  await enrol(page, site);
  await page.goto(`${site.origin}${routes.exemplos}`);
  const summary = page.getByText("Ver resolução e resposta", { exact: true });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const transition = await summary.evaluate((node) => {
    const panel = node.closest("details");
    if (!panel) throw new Error("O exemplo não tem painel de resolução.");
    const css = getComputedStyle(panel, "::details-content");
    return { duration: css.transitionDuration, easing: css.transitionTimingFunction };
  });
  const duration = await resolved(page, "transition-duration", "var(--duration-slow)");
  const easing = await resolved(page, "transition-timing-function", "var(--ease-out)");
  expect(transition.duration.split(", ")).toContain(duration);
  expect(transition.easing.startsWith(easing)).toBe(true);
  await summary.click();
  await expect(
    page.getByText("Multiplique pela escala.", { exact: true }),
  ).toBeVisible();
  const answer = page
    .locator(".st-answer")
    .filter({ has: page.getByRole("heading", { name: "Resposta" }) });
  await expect(answer.getByText("Dez metros.", { exact: true })).toBeVisible();
  await page.getByText("Recolher resolução", { exact: true }).click();
  await expect(answer).not.toBeVisible();

  await page.goto(`${site.origin}${routes.estrategia}?modo=exemplos`);
  const trail = page.getByRole("navigation", { name: "Etapas da estratégia" });
  await expect(trail.getByRole("link", { name: /^Exemplos\b/ })).toHaveCount(0);
  await expect(trail.getByRole("link", { name: /^Teoria\b/ })).toHaveAttribute(
    "aria-current",
    "step",
  );
  await (hasTouch ? useCompact(trail) : useSections(page, trail));
  await useNotes(page);
});

test("as ferramentas de leitura ficam no cabeçalho da etapa, separadas e com dica", async ({
  page,
  hasTouch,
}) => {
  await page.goto(routes.leitura);
  const head = page.locator(".st-stage-head");
  const size = head.getByRole("button", { name: "Tamanho do texto" });
  const offline = head.getByRole("link", { name: "Baixar para ler sem rede" });

  await expect(offline).toHaveAttribute("href", /\/caderno\/sem-rede\?aula=/);
  const [first, second] = await Promise.all([
    size.boundingBox(),
    offline.boundingBox(),
  ]);
  expect((second?.x ?? 0) - ((first?.x ?? 0) + (first?.width ?? 0))).toBeGreaterThan(4);
  await expect(head.locator(".st-stage-label")).toHaveCSS("padding-left", "0px");
  expect(await head.evaluate((node) => getComputedStyle(node).paddingLeft)).toBe(
    await resolved(page, "padding-left", "var(--pad-box)"),
  );

  if (!hasTouch) {
    await offline.hover();
    await expect(offline.locator(".st-tip")).toBeVisible();
    await expect(offline.locator(".st-tip")).toHaveText("Baixar para ler sem rede");
  }
});

async function useSections(page: Page, trail: Locator) {
  const sections = trail.locator(".st-trail-parts[data-open] a");

  await expect(sections).toHaveCount(2);
  await expect(sections.first()).toHaveText(/Ler a legenda/);
  const anchor = await sections.first().getAttribute("href");
  await sections.first().click();
  await expect(page).toHaveURL(new RegExp(`${anchor}$`));
  await expect(trail).toBeVisible();
}

async function useCompact(trail: Locator) {
  await expect(trail.getByRole("link")).toHaveCount(3);
  await expect(trail.locator(".st-trail-parts")).toBeHidden();
  await expect(trail.locator(".st-trail-short")).toHaveText([
    "Teoria",
    "Exercícios",
    "Rápida",
  ]);
}

async function useNotes(page: Page) {
  const note = "Rever a razão entre centímetros e metros.";
  const trigger = page.getByRole("button", { name: /^Anotações/ });
  const panel = page.getByRole("dialog", { name: "Minhas anotações" });
  const draft = panel.getByRole("textbox", { name: "Anotação sobre a estratégia" });

  await trigger.click();
  await expect(draft).toBeFocused();
  await draft.fill(note);
  await panel.getByRole("button", { name: "Salvar anotação" }).click();
  await expect(
    page.locator(".toast-card", { hasText: "Anotação salva." }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Anotações, 1 anotação salva" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.reload();
  await page.getByRole("button", { name: /^Anotações/ }).click();
  await expect(draft).toHaveValue(note);
}
