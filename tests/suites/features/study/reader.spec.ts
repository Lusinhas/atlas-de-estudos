import { expect, type Locator, type Page, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes";
import { closeBrowser, fixture } from "~/platform/hosting";

test("a abertura da unidade leva à primeira aula sem rolagem interna no texto", async ({
  page,
}) => {
  const site = await fixture();

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db.batch([
      db.prepare(`
        INSERT INTO lessons (id, module_id, slug, title, content, published_at, created_at)
        VALUES ('medir', 'unidade', 'medir', 'Medir um trajeto',
                '[]', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `),
      db
        .prepare(`
        INSERT INTO lesson_studies (source_key, document)
        VALUES ('medir', ?)
      `)
        .bind(
          JSON.stringify({
            unit: {
              title: "Medidas e escalas",
              lessons: [{ urlSlug: "unidades", title: "Unidades do desenho" }],
            },
          }),
        ),
    ]);

    await page.goto(`${site.origin}/aulas/matematica/medir`);
    const sequence = page.getByRole("navigation", { name: "Sequência de estudo" });
    const opening = sequence.getByRole("link", { name: /Abertura da unidade/ });
    await expect(opening).toHaveAttribute("href", "/aulas/matematica/unidades");
    await opening.click();
    await expect(page).toHaveURL(`${site.origin}/aulas/matematica/unidades`);
    const text = page.locator(".st-paper .rich p", {
      hasText: "Um centímetro representa dez metros.",
    });
    await expect(text.first()).toHaveCSS("overflow-y", "visible");
  } finally {
    await closeBrowser(page, site);
  }
});

test("a conclusão da leitura e da verificação libera a aula rápida neste aparelho", async ({
  page,
}) => {
  await page.goto(routes.rapida);
  const unlock = page.getByRole("region", { name: "Liberar a Aula rápida" });
  await expect(unlock).toBeVisible();
  await expect(
    unlock.getByRole("link", { name: "Fazer a verificação" }),
  ).toHaveAttribute("href", `${routes.exercicios}#verificacao`);
  const tabs = page.getByRole("navigation", { name: "Abas da aula" });
  const quick = tabs.getByRole("link", { name: "Aula rápida" });
  await expect(quick).toHaveAccessibleDescription(
    "Disponível após concluir a leitura e passar na verificação.",
  );
  await tabs.getByRole("link", { name: "Teoria" }).click();
  await expect(tabs.getByRole("group", { name: "Tamanho do texto" })).toBeVisible();
  await page.getByRole("button", { name: "Marcar aula como concluída" }).click();
  const completed = page.getByRole("button", { name: "Aula concluída", exact: true });
  await expect(completed).toHaveAttribute("aria-pressed", "true");
  await expect(completed.locator('[data-current="true"] svg')).toBeVisible();
  await completed.blur();
  await page.mouse.move(0, 0);
  await expect(completed).toHaveCSS(
    "background-color",
    await resolved(page, "background-color", "var(--success-surface)"),
  );
  const current = completed.locator('[data-current="true"]');
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(current).toHaveCSS(
    "transition-duration",
    await resolved(page, "transition-duration", "var(--duration-base)"),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(current).toHaveCSS("transition-duration", "0s");
  await tabs.getByRole("link", { name: "Exercícios" }).click();
  const verification = page.getByRole("region", { name: "Verificação da aula" });
  await verification.getByRole("button", { name: "Iniciar verificação" }).click();
  const submit = page.getByRole("button", { name: "Corrigir respostas" });
  await expect(submit).toBeDisabled();
  await expect(submit).toHaveCSS(
    "background-color",
    await resolved(page, "background-color", "var(--surface)"),
  );

  for (const [index, value] of [10, 20, 30].entries()) {
    const group = page.getByRole("group", { name: `Questão ${index + 1}` });
    await group.getByRole("radio", { name: new RegExp(`\\b${value}\\b`) }).check();
  }

  await submit.click();
  await expect(page.getByText("Correta", { exact: true })).toHaveCount(3);
  await quick.click();
  await page.reload();

  await expect(
    page.getByRole("heading", { name: "Aula rápida", exact: true }),
  ).toBeVisible();
  await expect(quick).not.toHaveAttribute("aria-describedby");
});

test("o leitor mantém a resolução, os atalhos do sumário e as anotações locais", async ({
  page,
  hasTouch,
}) => {
  await page.goto(routes.exemplos);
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

  await page.goto(`${routes.estrategia}?modo=exemplos`);
  const tabs = page.getByRole("navigation", { name: "Abas da aula" });
  await expect(tabs.getByRole("link", { name: "Exemplos resolvidos" })).toHaveCount(0);
  await expect(tabs.getByRole("link", { name: "Teoria" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  const trigger = page.getByRole("button", { name: "Sumário" });
  const contents = page.getByRole("navigation", { name: "Sumário da aula" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(contents).toBeVisible();
  await expect(contents.getByText("01", { exact: true })).toHaveCSS(
    "font-variant-numeric",
    "tabular-nums",
  );
  await page.keyboard.press("Escape");
  await expect(contents).not.toBeVisible();
  await expect(trigger).toBeFocused();
  if (hasTouch) {
    await trigger.tap();
  } else {
    await trigger.click();
  }
  await expect(contents).toBeVisible();
  await contents.evaluate(async (menu) => {
    await Promise.all(menu.getAnimations().map((animation) => animation.finished));
  });
  const first = contents.getByRole("link").first();
  const anchor = await first.getAttribute("href");
  if (hasTouch) {
    await first.tap();
  } else {
    await first.click();
  }
  await expect(page).toHaveURL(new RegExp(`${anchor}$`));
  await expect(contents).not.toBeVisible();

  await page.goto(routes.leitura);
  await expect(page.getByText("Um centímetro representa dez metros.")).toBeVisible();
  await expect(trigger).toHaveCount(0);
  const notes = page.locator("summary").filter({ hasText: "Minhas anotações" });
  const draft = page.getByRole("textbox", { name: "Anotação sobre a aula" });
  await notes.click();
  await draft.fill("Rever a razão entre centímetros e metros.");
  await page.getByRole("button", { name: "Salvar anotação" }).click();
  await expect(
    page.locator(".toast-card", { hasText: "Anotação salva." }),
  ).toBeVisible();
  await page.reload();
  await notes.click();
  await expect(draft).toHaveValue("Rever a razão entre centímetros e metros.");
});

test("as abas se realinham ao trocar o modo e reduzir a largura", async ({ page }) => {
  await page.goto(routes.exemplos);
  const tabs = page.getByRole("navigation", { name: "Abas da aula" });

  for (const width of [1440, 900, 780, 700, 680, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    await tabs.getByRole("link", { name: "Teoria", exact: true }).click();
    const examples = tabs.getByRole("link", {
      name: "Exemplos resolvidos",
      exact: true,
    });
    if (width === 700 || width === 680) {
      expect(await widthAtModeTransition(examples)).toBe(width);
    } else {
      await examples.click();
    }
    await expect
      .poll(() =>
        tabs.evaluate((nav) => {
          const modes = nav.querySelector(".st-modes");
          const active = nav.querySelector("[data-mode=exemplos][aria-current=page]");

          const marker = modes?.querySelector(".st-mode-paint");

          if (!modes || !active || !marker) {
            return false;
          }

          const rail = modes.getBoundingClientRect();
          const tab = active.getBoundingClientRect();
          const clip = getComputedStyle(marker).clipPath;
          const inset = clip.match(/^inset\(([^)]*?) round /)?.[1];

          if (!inset) {
            return false;
          }

          const [top, right = top, bottom = top, left = right] = inset
            .split(" ")
            .map(Number.parseFloat);

          return (
            nav.scrollWidth <= nav.clientWidth + 1 &&
            modes.scrollWidth <= modes.clientWidth + 1 &&
            Math.abs(rail.left + left - tab.left) < 0.5 &&
            Math.abs(rail.top + top - tab.top) < 0.5 &&
            Math.abs(rail.right - right - tab.right) < 0.5 &&
            Math.abs(rail.bottom - bottom - tab.bottom) < 0.5
          );
        }),
      )
      .toBe(true);
  }
});

async function widthAtModeTransition(tab: Locator) {
  return tab.evaluate(async (link: HTMLAnchorElement) => {
    link.click();
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    const surface = document.querySelector(".st-pages");
    const arrival = surface?.getAnimations().find((animation) => animation.id === "");
    if (!arrival) {
      throw new Error("A apresentação precisa animar a mudança de aba.");
    }

    arrival.pause();
    arrival.currentTime = 0;
    const width = document.documentElement.scrollWidth;
    arrival.play();

    return width;
  });
}

async function resolved(page: Page, property: string, value: string) {
  return page.evaluate(
    ([name, token]) => {
      const probe = document.createElement("span");
      probe.style.setProperty(name, token);
      document.body.append(probe);
      const result = getComputedStyle(probe).getPropertyValue(name);
      probe.remove();

      return result;
    },
    [property, value],
  );
}
