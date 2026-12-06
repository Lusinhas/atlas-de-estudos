import { expect, test } from "@playwright/test";

import { question } from "~/platform/fixtures/catalog";
import { closeBrowser, fixture } from "~/platform/hosting";

test("o formulário mantém a fase de um link mesmo sem ela no catálogo", async ({
  page,
}) => {
  await page.goto("/questoes?fases=Etapa+%C3%BAnica");

  const phase = page.getByRole("combobox", { name: "Fase", exact: true });

  await expect(phase).toHaveValue("Etapa única");
  await page.getByRole("searchbox", { name: "Pesquisar" }).fill("razão");
  await page.getByRole("button", { name: "Buscar questões" }).click();

  await expect(page).toHaveURL(
    (url) =>
      url.searchParams.get("busca") === "razão" &&
      url.searchParams.get("fases") === "Etapa única",
  );
  await expect(phase).toHaveValue("Etapa única");
});

test("a busca demorada mostra a faixa até a chegada dos resultados", async ({
  page,
}) => {
  const term = "termo-sem-questoes";
  const reduced = page.viewportSize()?.width === 390;
  await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
  await page.goto("/questoes");

  const send = Promise.withResolvers<void>();
  await page.route(
    (url) => url.pathname === "/questoes" && url.searchParams.get("busca") === term,
    async (route) => {
      await send.promise;
      await route.continue();
    },
  );
  const main = page.getByRole("main");
  const results = main.locator("[data-catalog-results]");
  await main.getByRole("searchbox", { name: "Pesquisar" }).fill(term);
  const search = main.getByRole("button", { name: "Buscar questões" }).click();

  try {
    await expect(results).toHaveAttribute("aria-busy", "true");
    expect(
      await main.evaluate((node) => {
        const bar = getComputedStyle(node, "::before");
        return [bar.content, bar.position, bar.height, bar.animationName];
      }),
    ).toEqual(['""', "fixed", "3px", reduced ? "none" : "atlas-loading"]);
  } finally {
    send.resolve();
    await search;
  }

  await expect(results.getByRole("status")).toHaveText(
    "Nenhuma questão corresponde a esses filtros.",
  );
  await expect(results).not.toHaveAttribute("aria-busy", "true");
  expect(
    await main.evaluate((node) => getComputedStyle(node, "::before").content),
  ).toBe("none");
});

test("responder preserva a marca de revisão feita em outra aba", async ({
  page,
  context,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const path = `/questoes/${question}`;
  await page.goto(path);
  const answer = page.getByRole("radio", { name: /A Um/ });
  await answer.check();
  const alternative = answer.locator("..");
  const badge = alternative.locator("strong");
  await expect(alternative).toHaveCSS("transition-duration", "0.16s, 0.16s, 0.16s");
  await expect(badge).toHaveCSS("transition-duration", "0.16s, 0.16s, 0.16s");
  await expect(badge).toHaveCSS("animation-name", "none");

  const second = await context.newPage();
  await second.goto(path);
  const review = second.getByRole("checkbox", { name: "Revisar depois" });
  await review.click();
  await expect(review).toBeChecked();
  await second.close();

  const form = page.locator(".pr-answer");
  await form.evaluate((node) => {
    node.addEventListener("transitionrun", (event) => {
      if (
        event instanceof TransitionEvent &&
        event.propertyName === "grid-template-rows" &&
        event.target instanceof HTMLElement
      ) {
        event.target.dataset.expanding = "true";
      }
    });
  });
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(page.getByText("Resposta incorreta", { exact: true })).toBeVisible();
  await expect(form.locator(".pr-answer-reveal[data-expanding]")).toHaveCount(2);
  await expect(form.getByText("Sua resposta", { exact: true })).toHaveCount(0);
  await expect(answer).toBeChecked();
  const key = form.getByRole("radio", { name: /B Dois Gabarito/ });
  await expect(key).toBeVisible();
  await expect(key.locator("..").locator(".pr-choice-key svg path")).toHaveCSS(
    "animation-duration",
    "0.32s",
  );
  await expect(answer.locator("..")).toHaveCSS("background-color", "rgb(68, 43, 42)");
  await expect(key.locator("..")).toHaveCSS("background-color", "rgb(25, 59, 52)");

  const reason = form.getByRole("radio", { name: "Cálculo" });
  await reason.press("Space");
  await expect(reason).toBeFocused();
  const reasonLabel = reason.locator("..");
  await expect(reasonLabel).toHaveCSS("outline-width", "3px");
  await expect
    .poll(() =>
      reasonLabel.evaluate((label) => {
        const slot = label.closest(".pr-answer-reveal > div")?.getBoundingClientRect();
        const box = label.getBoundingClientRect();
        const css = getComputedStyle(label);
        const inset =
          Number.parseFloat(css.outlineWidth) + Number.parseFloat(css.outlineOffset);

        return (
          !!slot &&
          box.top - inset >= slot.top &&
          box.right + inset <= slot.right &&
          box.bottom + inset <= slot.bottom &&
          box.left - inset >= slot.left
        );
      }),
    )
    .toBe(true);

  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Revisar depois" })).toBeChecked();
});

test("o material de apoio recolhe e reabre pelo teclado", async ({ page }) => {
  const site = await fixture();
  const text = "Use a tabela para comparar as quantidades.";
  const second = "Uma escala aproxima o mapa da cidade.";
  const sources = [
    "Caderno de conferência. Texto de apoio.",
    "Caderno de conferência. Trecho em versos.",
  ];

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare("UPDATE questions SET context = ? WHERE id = ?")
      .bind(
        JSON.stringify([
          { type: "paragraph", text },
          { type: "source", text: sources[0] },
          { type: "quote", text: second },
          { type: "source", text: sources[1] },
        ]),
        question,
      )
      .run();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(`${site.origin}/questoes/${question}`);
    const panel = page.locator(".pr-context");
    const summary = panel.locator("summary");
    const support = panel.getByText(text, { exact: true });
    await expect(support).toBeVisible();
    const cards = panel.locator(".pr-document");
    await expect(cards).toHaveCount(2);
    await expect(cards.nth(0)).toContainText(text);
    await expect(cards.nth(0)).toContainText(sources[0]);
    await expect(cards.nth(1)).toContainText(second);
    await expect(cards.nth(1)).toContainText(sources[1]);
    await page.setViewportSize({ width: 320, height: 640 });
    await expect(summary).toHaveCSS("height", "44px");
    await expect(summary).toHaveAccessibleName("Material de apoio");
    await panel.evaluate((details) => {
      details.addEventListener("transitionrun", (event) => {
        if (
          event instanceof TransitionEvent &&
          event.propertyName === "--panel-opacity"
        ) {
          details.setAttribute(
            "data-test-transition",
            details.hasAttribute("open") ? "opening" : "closing",
          );
        }
      });
    });

    await summary.press("Space");
    await expect(panel).toHaveAttribute("data-test-transition", "closing");
    await expect(support).toBeHidden();
    await expect(panel).not.toHaveAttribute("open");
    await summary.press("Enter");
    await expect(panel).toHaveAttribute("data-test-transition", "opening");
    await expect(support).toBeVisible();
    await expect(panel).toHaveAttribute("open", "");
    await expect(summary).toBeFocused();

    await page.emulateMedia({ reducedMotion: "reduce" });
    await summary.press("Space");
    await expect(support).toBeHidden();
    expect(
      await panel.evaluate(
        (details) => getComputedStyle(details, "::details-content").transitionDuration,
      ),
    ).toBe("0s");
    await summary.getByText("Material de apoio", { exact: true }).click();
    await expect(support).toBeVisible();
  } finally {
    await closeBrowser(page, site);
  }
});

test("as pistas e o motivo do erro acompanham a questão até o caderno", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`/questoes/${question}`);

  await expect(page.getByText("Divida vinte por dez.")).toHaveCount(0);
  await page.getByRole("button", { name: /revelar primeira pista/i }).click();

  const firstHint = page
    .getByRole("listitem")
    .filter({ hasText: "Identifique os dois valores." });
  await expect(firstHint).toBeVisible();
  await expect(firstHint).toHaveCSS("animation-name", "reveal-hint");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: /próxima pista/i }).click();

  const lastHint = page
    .getByRole("listitem")
    .filter({ hasText: "Divida vinte por dez." });
  await expect(lastHint).toBeFocused();
  await expect(lastHint).toHaveCSS("animation-name", "none");

  await page.getByRole("radio", { name: /A Um/ }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(page.locator(".pr-answer-reveal").first()).toHaveCSS(
    "transition-property",
    "all",
  );
  await page.getByRole("radio", { name: "Cálculo" }).check();
  await page.getByRole("button", { name: "Salvar motivo" }).click();

  const notice = page.locator(".toast-card", { hasText: "Motivo salvo." });
  await expect(notice).toBeVisible();
  await notice.getByRole("button", { name: "Fechar aviso" }).click();
  await expect(notice).toHaveCount(0);
  await expect(page.getByText("Resposta incorreta", { exact: true })).toBeVisible();

  await page.goto("/caderno/erros");

  await expect(
    page
      .getByRole("link", { name: /questão/i, exact: false })
      .and(page.locator(`a[href="/questoes/${question}"]`)),
  ).toBeVisible();

  await page.getByText("Editar classificação", { exact: true }).click();
  await page
    .getByRole("combobox", { name: "Por que você errou?" })
    .selectOption("tempo");
  await page.getByRole("button", { name: "Salvar motivo" }).click();
  await expect(
    page.getByRole("article").getByText("Tempo", { exact: true }).first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Remover classificação" }).click();
  await expect(
    page.getByRole("heading", { name: "Nenhuma questão classificada" }),
  ).toBeVisible();
});
