import { expect, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes";

const sections = [routes.biblioteca, routes.treinos];
const pages = [
  routes.curso,
  routes.leitura,
  routes.matematica,
  routes.estrategias,
  routes.estrategia,
];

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
    const steps = trail.getByRole("link");

    await expect(trail.locator(":scope > :last-child")).toHaveText(title);
    await expect(trail.locator(":scope > :last-child")).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(steps).toHaveCount(path.split("/").length - 1);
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
