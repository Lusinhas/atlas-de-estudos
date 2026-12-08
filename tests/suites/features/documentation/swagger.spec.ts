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
    page.getByRole("banner").getByRole("link", { name: "Atlas de Estudos, início" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "OpenAPI em JSON" })).toHaveAttribute(
    "href",
    "/api/openapi.json",
  );
  expect((await contract.request().allHeaders()).cookie).toBeUndefined();

  const spec = await contract.json();
  await expect(
    page.getByRole("heading", { level: 2, name: new RegExp(spec.info.title) }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText([
    "Documentação da API",
  ]);
  expect(spec.paths["/api/health"].get).toBeTruthy();
  expect(
    Object.keys(spec.paths).filter((path) => /\/(admin|sync|student)(\/|$)/.test(path)),
  ).toEqual([]);
  const simulation = spec.paths["/api/simulations"].post;
  await expect(page.locator(".servers-title")).toHaveText("Servidores");
  await expect(page.locator("section.models h4")).toContainText("Esquemas");
  const filter = page.getByPlaceholder("Filtrar por tag ou caminho");
  await filter.fill(simulation.tags[0]);
  await expect(page.locator(".opblock-tag")).toHaveCount(1);
  await page.locator(".opblock-tag button").press("Enter");

  const operation = page.locator(".opblock-post").filter({
    has: page.locator('[data-path="/api/simulations"]'),
  });
  await operation.locator(".opblock-summary-control").press("Enter");
  await expect(operation.locator(".opblock-summary-method")).toHaveText("POST");
  await expect(operation.getByRole("heading", { name: "Respostas" })).toBeVisible();
  await expect(page.locator(".opblock-tag .expand-operation")).toHaveAttribute(
    "title",
    "Fechar grupo",
  );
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
