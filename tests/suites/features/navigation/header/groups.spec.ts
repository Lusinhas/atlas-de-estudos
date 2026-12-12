import { expect, type Locator, type Page, test } from "@playwright/test";

test.use({
  trace: "off",
  video: "off",
  screenshot: "off",
  reducedMotion: "no-preference",
});

const training = { name: "Treinos", exact: true };
const strategies = { name: "Estratégias de prova" };

test("as subseções abrem pela seta ou pela seção, não ao passar o mouse", async ({
  page,
}) => {
  test.skip(
    (page.viewportSize()?.width ?? 0) < 1280,
    "O menu lateral mostra as subseções a partir de 1280 px.",
  );
  await page.goto("/aulas");
  const sections = rail(page);
  const sublink = sections.getByRole("link", strategies);

  await sections.getByRole("link", training).hover();
  await expect(sublink).toBeHidden();

  const more = sections.getByRole("button", { name: "Subseções de Treinos" });
  await more.click();
  await expect(more).toHaveAttribute("aria-expanded", "true");
  await expect(sublink).toBeVisible();
  expect(await opening(page)).toEqual({ rows: 2, fade: 1 });
});

test("no trilho, as subseções abrem pelo clique, não ao passar o mouse", async ({
  page,
}) => {
  test.skip(
    (page.viewportSize()?.width ?? 0) < 1024,
    "O trilho aparece a partir de 1024 px.",
  );
  await page.setViewportSize({ width: 1100, height: 800 });
  await page.goto("/aulas");
  const sections = rail(page);
  const sublink = sections.getByRole("link", strategies);
  const more = sections.getByRole("button", { name: "Subseções de Treinos" });

  await more.hover();
  await expect(sublink).toBeHidden();
  await expect(more).toHaveAttribute("aria-expanded", "false");

  await more.click();
  await expect(more).toHaveAttribute("aria-expanded", "true");
  await expect(sublink).toBeVisible();
  await expect.poll(() => shown(sublink)).toBeGreaterThan(40);

  await page.keyboard.press("Escape");
  await expect(sublink).toBeHidden();
  await expect(more).toBeFocused();
  await expect(more).toHaveAttribute("aria-expanded", "false");

  await more.click();
  await expect(sublink).toBeVisible();
  await page.mouse.click(700, 400);
  await expect(sublink).toBeHidden();

  await more.click();
  await sublink.click();
  await expect(page).toHaveURL(/\/treinos\/estrategias$/);
});

test("recolher o menu mantém o controle das subseções visível e acessível", async ({
  page,
  hasTouch,
}) => {
  test.skip(hasTouch, "O botão de recolher existe no computador.");
  await page.goto("/aulas");
  await page.getByRole("button", { name: "Recolher menu" }).click();
  const sections = rail(page);
  const more = sections.getByRole("button", { name: "Subseções de Treinos" });
  await expect(more).toHaveCSS("opacity", "1");
  await more.focus();
  await page.keyboard.press("Enter");
  await expect
    .poll(() => shown(sections.getByRole("link", strategies)))
    .toBeGreaterThan(40);
  await expect(more).toHaveAttribute("aria-expanded", "true");
  await expect(sections.getByRole("link", strategies)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(more).toBeFocused();
});

test("ao trocar de seção, os grupos se dobram na página nova", async ({ page }) => {
  test.skip(
    (page.viewportSize()?.width ?? 0) < 1280,
    "O menu lateral mostra as subseções a partir de 1280 px.",
  );
  await page.goto("/provas", { waitUntil: "networkidle" });
  await page.addInitScript(recordFold);

  await rail(page).getByRole("link", training).click();
  await expect(page).toHaveURL(/\/treinos$/);
  const fold = await page.evaluate(() => sessionStorage.getItem("test:fold"));

  expect(JSON.parse(fold ?? "null")).toMatchObject({
    "/provas": true,
    "/treinos": true,
  });
  await expect(rail(page).getByRole("link", strategies)).toBeVisible();
  await expect(rail(page).getByRole("link", { name: "Simulados" })).toBeHidden();
});

function rail(page: Page) {
  return page.getByRole("navigation", { name: "Seções de estudo" });
}

function shown(link: Locator) {
  return link.locator(".side-label").evaluate((label) => {
    const opacity = Number(getComputedStyle(label).opacity);

    return opacity * label.getBoundingClientRect().width;
  });
}

function opening(page: Page) {
  return page.evaluate(() => {
    const probe = document.createElement("i");
    probe.style.transitionDuration = "var(--duration-slow)";
    document.body.append(probe);
    const seconds = (node?: Element | null) =>
      Number.parseFloat(node ? getComputedStyle(node).transitionDuration : "0");
    const slow = seconds(probe);
    probe.remove();
    const group = document.querySelector(".side-group:has([aria-expanded='true'])");

    return {
      rows: seconds(group?.querySelector(".side-sub-wrap")) / slow,
      fade: seconds(group?.querySelector(".side-sub-inner")) / slow,
    };
  });
}

function recordFold() {
  document.addEventListener(
    "DOMContentLoaded",
    () => {
      const groups = [...document.querySelectorAll(".sections-rail .side-group")];
      const folding = groups.map((group) => [
        group.querySelector(".side-link")?.getAttribute("href"),
        group
          .querySelector(".side-sub-wrap")
          ?.getAnimations()
          .some(
            (motion) =>
              (motion as CSSTransition).transitionProperty === "grid-template-rows",
          ),
      ]);
      sessionStorage.setItem("test:fold", JSON.stringify(Object.fromEntries(folding)));
    },
    { once: true },
  );
}
