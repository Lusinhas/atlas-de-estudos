import { expect, type Locator, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";

const sections = [routes.biblioteca, routes.treinos, routes.estrategias];
const pages = [routes.curso, routes.leitura, routes.matematica, routes.estrategia];

test("o caminho do estudo segue o endereço e usa o título de cada página", async ({
  page,
}) => {
  const titles = new Map<string, string>();
  const links: string[][] = [];

  for (const path of sections) {
    await page.goto(path);
    titles.set(
      path,
      (await page.getByRole("heading", { level: 1 }).textContent()) ?? "",
    );
    await expect(
      page.getByRole("navigation", { name: "Caminho da página" }),
    ).toHaveCount(0);
  }

  for (const path of pages) {
    await page.goto(path);
    const title = (await page.getByRole("heading", { level: 1 }).textContent()) ?? "";
    const trail = page.getByRole("navigation", { name: "Caminho da página" });
    const steps = trail.getByRole("link", { includeHidden: true });

    await expect(trail.locator(":scope > :last-child")).toHaveText(title);
    await expect(trail.locator(":scope > :last-child")).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(steps).toHaveCount(path.split("/").length - 1);
    if ((page.viewportSize()?.width ?? 1440) <= 720) {
      await expectBack(trail, path);
    }
    titles.set(path, title);
    links.push(
      ...(await steps.evaluateAll((items) =>
        items.map((item) => [item.getAttribute("href") ?? "", item.textContent ?? ""]),
      )),
    );
  }

  for (const [href, label] of links) {
    expect(href === "/" ? "Início" : titles.get(href), href).toBe(label);
  }
});

async function expectBack(trail: Locator, path: string) {
  const back = trail.getByRole("link");
  const parent = path.split("/").slice(0, -1).join("/") || "/";

  await expect(back).toHaveCount(1);
  await expect(back).toHaveAttribute("href", parent);
  await expect(trail.locator('[aria-current="page"]')).toBeHidden();
  const box = await back.evaluate((link) => ({
    height: Math.round(link.getBoundingClientRect().height),
    whole: link.scrollWidth <= link.clientWidth,
  }));
  expect(box).toEqual({ height: 44, whole: true });
}
