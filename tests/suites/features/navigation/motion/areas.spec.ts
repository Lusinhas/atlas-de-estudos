import { expect, type Locator, type Page } from "@playwright/test";
import { enterTeam } from "~/features/entry/team/session";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

const inverted = { background: true, ink: true, blend: "normal" };

test("a seleção das áreas desliza antes da troca de página e não se repete", async ({
  page,
  site,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/aulas`);
  const areas = page.getByRole("navigation", { name: "Áreas administrativas" });
  const rail = areas.locator("[data-painted]");
  const target = areas.getByRole("link", { name: "Questões" });
  await expect(rail).toHaveCount(1);
  await target.evaluate(recordDeparture);

  await target.click();
  await expect(target).toHaveAttribute("aria-current", "page");
  await expect(rail).toHaveCount(1);
  await expect(rail).not.toHaveAttribute("data-moving");
  await expect(target).toHaveCSS("--tab-clip", /^inset\(0px 0px 0px 0px /);
  expect(await departure(page)).toEqual({
    moving: true,
    clip: expect.stringMatching(/^inset\(0px 0px 0px 0px /),
  });
  expect(await inversion(target)).toEqual(inverted);
});

test("com movimento reduzido, a seleção das áreas muda sem deslizar", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/aulas`, { waitUntil: "networkidle" });
  const areas = page.getByRole("navigation", { name: "Áreas administrativas" });
  const target = areas.getByRole("link", { name: "Questões" });
  await target.evaluate(recordDeparture);

  await target.click();
  await expect(target).toHaveAttribute("aria-current", "page");
  await page.waitForLoadState("networkidle");
  await expect(areas.locator("[data-painted], [data-moving]")).toHaveCount(0);
  expect(await departure(page)).toEqual({ moving: false, clip: "" });
  expect(await marks(areas)).toEqual([["Questões", "none"]]);
  expect(await inversion(target)).toEqual(inverted);
});

function recordDeparture(link: HTMLElement) {
  window.navigation.addEventListener(
    "navigate",
    () => {
      const moving = Boolean(link.parentElement?.hasAttribute("data-moving"));
      const clip = link.style.getPropertyValue("--tab-clip");
      sessionStorage.setItem("test:departure", JSON.stringify({ moving, clip }));
    },
    { once: true },
  );
}

async function departure(page: Page) {
  const stored = await page.evaluate(() => sessionStorage.getItem("test:departure"));
  return JSON.parse(stored ?? "null");
}

function marks(areas: Locator) {
  return areas.getByRole("link").evaluateAll((links) =>
    links.flatMap((link) => {
      const mark = getComputedStyle(link, "::before");
      const drawn = !["none", "normal"].includes(mark.content);

      return drawn ? [[link.textContent, mark.clipPath]] : [];
    }),
  );
}

function inversion(link: Locator) {
  return link.evaluate((node) => {
    const probe = document.createElement("span");
    probe.style.background = "var(--select)";
    probe.style.color = "var(--select-ink)";
    node.append(probe);
    const expected = getComputedStyle(probe);
    const mark = getComputedStyle(node, "::before");
    const result = {
      background: mark.backgroundColor === expected.backgroundColor,
      ink: getComputedStyle(node).color === expected.color,
      blend: mark.mixBlendMode,
    };
    probe.remove();

    return result;
  });
}
