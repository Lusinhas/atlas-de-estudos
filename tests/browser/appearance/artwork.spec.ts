import { artworkTest, expect, test } from "../../inputs/browser";

import { inside } from "./bounds";

const square = '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"/>';

const catalogs = [
  { path: "/", cards: ".feature", count: 3, cover: ".heroGrid" },
  { path: "/aulas", cards: ".areaCard", count: 4, cover: ".mast" },
  { path: "/treinos", cards: ".trackDirectory a", count: 2, cover: ".mast" },
];

test("as três capas da oficina têm a mesma altura e tipografia", async ({ page }) => {
  await page.route("https://cdn-icons-png.flaticon.com/512/**", (route) =>
    route.fulfill({ contentType: "image/svg+xml", body: square }),
  );
  const sizes = [];

  for (const path of ["/redacoes", "/redacoes/modelos", "/redacoes/repertorios"]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const cover = page.locator(".mast");
    await inside(cover);
    const heading = cover.getByRole("heading", { level: 1 });
    sizes.push({
      height: await cover.evaluate((node) => node.clientHeight),
      font: await heading.evaluate((node) => getComputedStyle(node).fontSize),
    });
  }

  expect(sizes.slice(1)).toEqual([sizes[0], sizes[0]]);
});

for (const { path, cards, count, cover } of catalogs) {
  const illustrationTest = path === "/" ? artworkTest : test;

  illustrationTest(
    `ilustrações permanecem dentro de seus painéis em ${path}`,
    async ({ page, isMobile }) => {
      await page.route("https://cdn-icons-png.flaticon.com/512/**", (route) =>
        route.fulfill({ contentType: "image/svg+xml", body: square }),
      );
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await inside(page.locator(cover));

      if (path === "/") {
        await inside(page.locator(".aboutCover"));
      }

      const items = page.locator(cards);
      await expect(items).toHaveCount(count);

      for (const item of await items.all()) {
        const mark = path === "/treinos" ? ".trackMark svg" : "img.art";
        await inside(item, mark);
        const action = path === "/" ? item.getByRole("link") : item;
        await action.focus();
        await expect(action).toBeFocused();

        if (!isMobile) {
          await action.hover();
        }

        await inside(item, mark);
      }
    },
  );
}

test("os cartões de área alternam o filtro no lugar", async ({ page }) => {
  await page.goto("/aulas");
  const areas = page.getByRole("navigation", { name: "Filtrar aulas por área" });
  const math = areas.getByRole("link", { name: "Matemática" });
  const languages = areas.getByRole("link", { name: "Linguagens" });
  const requests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/aulas.data") {
      requests.push(request.url());
    }
  });

  await math.focus();
  await math.press("Enter");
  await expect(math).toHaveAttribute("aria-current", "true");
  await expect(page).toHaveURL(/area=matematica/);
  await languages.click();
  await expect(languages).toHaveAttribute("aria-current", "true");
  await expect(math).not.toHaveAttribute("aria-current", "true");
  await page.goBack();
  await expect(math).toHaveAttribute("aria-current", "true");
  await math.click();
  await expect(areas.locator("[aria-current]")).toHaveCount(0);
  expect(requests).toEqual([]);
});
