import { expect, test } from "@playwright/test";

test("o Swagger apresenta o contrato real em modo de leitura usando apenas o Atlas", async ({
  context,
  page,
  baseURL,
}) => {
  const origin = new URL(baseURL ?? "").origin;
  const rejected: string[] = [];
  await context.addCookies([{ name: "atlas_docs_probe", value: "1", url: origin }]);
  await context.route("**/*", async (route) => {
    const request = route.request();

    if (new URL(request.url()).origin !== origin || request.method() !== "GET") {
      rejected.push(request.url());
      await route.abort();

      return;
    }

    await route.continue();
  });

  const response = page.waitForResponse(
    (r) => new URL(r.url()).pathname === "/api/openapi.json",
  );
  await page.goto("/api/docs?url=https://ignored.invalid/schema.json");
  const contract = await response;
  expect(contract.ok()).toBe(true);
  await expect(
    page.getByRole("link", { name: "Atlas de Estudos, início" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "OpenAPI em JSON" })).toHaveAttribute(
    "href",
    "/api/openapi.json",
  );
  expect((await contract.request().allHeaders()).cookie).toBeUndefined();

  const spec = await contract.json();
  await expect(
    page.getByRole("heading", { name: new RegExp(spec.info.title) }),
  ).toBeVisible();
  expect(spec.paths["/api/health"].get).toBeTruthy();
  expect(
    Object.keys(spec.paths).filter((path) => /\/(admin|sync|student)(\/|$)/.test(path)),
  ).toEqual([]);
  const simulation = spec.paths["/api/simulations"].post;
  const filter = page.getByPlaceholder("Filter by tag or path");
  await filter.fill(simulation.tags[0]);
  await expect(page.locator(".opblock-tag")).toHaveCount(1);
  await page.locator(".opblock-tag button").press("Enter");

  const operation = page.locator(".opblock-post").filter({
    has: page.locator('[data-path="/api/simulations"]'),
  });
  await operation.locator(".opblock-summary-control").press("Enter");
  await expect(operation.locator(".opblock-summary-method")).toHaveText("POST");
  await expect(operation.getByRole("heading", { name: "Responses" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: /try it out|execute|authorize/i }),
  ).toHaveCount(0);
  const links = operation.locator(".response-col_links");
  await expect(links.first()).toBeVisible();
  const bounds = await links.first().evaluate((cell) => ({
    right: Math.ceil(cell.getBoundingClientRect().right),
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(bounds.right).toBeLessThanOrEqual(bounds.viewport);
  expect(bounds.document).toBeLessThanOrEqual(bounds.viewport);
  expect(rejected).toEqual([]);
});

test("no celular, o menu da documentação fecha com Escape, toque fora e histórico", async ({
  page,
  hasTouch,
}) => {
  test.skip(!hasTouch, "As seções ficam no menu apenas no celular.");
  await page.goto("/api/docs");
  const header = page.getByRole("banner");
  const menu = header.locator(".mast-menu");
  const toggle = menu.locator("summary");
  const lessons = header
    .getByRole("navigation", { name: "Seções de estudo" })
    .getByRole("link", { name: "Aulas" });

  await toggle.click();
  await expect(toggle.getByText("Fechar", { exact: true })).toBeVisible();
  await expect(lessons).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle.getByText("Menu", { exact: true })).toBeVisible();
  await expect(menu).not.toHaveAttribute("open");
  await expect(lessons).toBeHidden();
  await expect(toggle).toBeFocused();

  await toggle.tap();
  await expect(lessons).toBeVisible();
  await page.getByText("Consulte as operações públicas de leitura e prática").tap();
  await expect(menu).not.toHaveAttribute("open");
  await expect(lessons).toBeHidden();

  await toggle.tap();
  await expect(menu).toHaveAttribute("open", "");
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  await expect(menu).not.toHaveAttribute("open");
  await expect(toggle.getByText("Menu", { exact: true })).toBeVisible();
});

test("as duas formas do endereço de documentação aceitam GET e HEAD", async ({
  request,
}) => {
  for (const path of ["/api/docs", "/api/docs/"]) {
    const page = await request.get(path);
    expect(page.ok()).toBe(true);
    expect(page.headers()["content-type"]).toContain("text/html");
    expect(page.headers()["content-security-policy"]).toContain("connect-src 'self'");
    expect((await request.head(path)).status()).toBe(200);

    const denied = await request.post(path);
    expect(denied.status()).toBe(405);
    expect(denied.headers().allow).toBe("GET, HEAD");
  }
});
