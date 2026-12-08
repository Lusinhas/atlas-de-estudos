import { expect, type Locator, type Page } from "@playwright/test";
import { routes } from "~/features/rendering/routes";
import { enrol } from "~/features/study/support/student";
import { resolved } from "~/features/study/support/tokens";
import { test } from "~/platform/hosting/site";

test("o leitor mantém a resolução, os atalhos do sumário e as anotações locais", async ({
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
  const flow = page.getByRole("navigation", { name: "Modos da estratégia" });
  await expect(flow.getByRole("link", { name: "Exemplos resolvidos" })).toHaveCount(0);
  await expect(flow.getByRole("link", { name: "Teoria" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  const trigger = page.getByRole("button", { name: "Sumário" });
  if (hasTouch) {
    await usePopover(page, trigger);
  } else {
    await useOutline(page, trigger);
  }

  await page.goto(`${site.origin}${routes.leitura}`);
  await expect(page.getByText("Um centímetro representa dez metros.")).toBeVisible();
  await expect(trigger).toHaveCount(0);
  const notes = page.getByRole("region", { name: "Minhas anotações" });
  const draft = notes.getByRole("textbox", { name: "Anotação sobre a aula" });
  await draft.fill("Rever a razão entre centímetros e metros.");
  await notes.getByRole("button", { name: "Salvar anotação" }).click();
  await expect(
    page.locator(".toast-card", { hasText: "Anotação salva." }),
  ).toBeVisible();
  await page.reload();
  await expect(draft).toHaveValue("Rever a razão entre centímetros e metros.");
});

test("as ferramentas de leitura ficam no cabeçalho, separadas e com dica", async ({
  page,
  hasTouch,
}) => {
  await page.goto(routes.leitura);
  const head = page.locator(".st-headbox");
  const size = head.getByRole("button", { name: "Tamanho do texto" });
  const offline = head.getByRole("link", { name: "Baixar para ler sem rede" });

  await expect(offline).toHaveAttribute("href", /\/caderno\/sem-rede\?aula=/);
  const [first, second] = await Promise.all([
    size.boundingBox(),
    offline.boundingBox(),
  ]);
  expect((second?.x ?? 0) - ((first?.x ?? 0) + (first?.width ?? 0))).toBeGreaterThan(4);

  if (!hasTouch) {
    await offline.hover();
    await expect(offline.locator(".st-tip")).toBeVisible();
    await expect(offline.locator(".st-tip")).toHaveText("Baixar para ler sem rede");
  }
});

async function useOutline(page: Page, trigger: Locator) {
  const outline = page.getByRole("navigation", { name: "Nesta estratégia" });

  await expect(trigger).toBeHidden();
  await expect(outline.locator(".st-outline-number").first()).toHaveText("1");
  await expect(outline.locator(".st-outline-number").first()).toHaveCSS(
    "font-variant-numeric",
    "tabular-nums",
  );
  const first = outline.getByRole("link").first();
  const anchor = await first.getAttribute("href");
  await first.click();
  await expect(page).toHaveURL(new RegExp(`${anchor}$`));
  await expect(outline).toBeVisible();
}

async function usePopover(page: Page, trigger: Locator) {
  const contents = page.getByRole("navigation", { name: "Sumário da estratégia" });

  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(contents).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(contents).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.tap();
  await expect(contents).toBeVisible();
  await contents.evaluate(async (menu) => {
    await Promise.all(menu.getAnimations().map((animation) => animation.finished));
  });
  const first = contents.getByRole("link").first();
  const anchor = await first.getAttribute("href");
  await first.tap();
  await expect(page).toHaveURL(new RegExp(`${anchor}$`));
  await expect(contents).not.toBeVisible();
}
