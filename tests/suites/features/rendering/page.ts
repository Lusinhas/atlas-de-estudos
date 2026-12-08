import type { Page } from "@playwright/test";
import { viewport } from "./viewport";

const pending =
  /^(?:Carregando (?:o |a )?(?:acervo|conteúdo|aula|curso|progresso)|Consultando o (?:estado desta disciplina no|seu) caderno)/i;

export async function watch(page: Page, origin: string) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    const text = message.text();

    if (message.type() === "error" && !text.startsWith("Failed to load resource:")) {
      errors.push(text);
    }
  });
  page.on("response", (response) => {
    const path = new URL(response.url()).pathname;

    if (response.status() < 400 || response.request().isNavigationRequest()) {
      return;
    }

    if (path !== "/api/admin/me" || response.status() !== 401) {
      errors.push(`HTTP ${response.status()} ${path}`);
    }
  });
  page.on("requestfailed", (request) => {
    errors.push(`${request.failure()?.errorText} ${request.url()}`);
  });
  await page.route(
    (url) => ["http:", "https:"].includes(url.protocol) && url.origin !== origin,
    (route) => route.abort("blockedbyclient"),
  );

  return errors;
}

export async function render(page: Page, path: string, name: string, errors: string[]) {
  const response = await page.goto(path);
  const main = page.getByRole("main");
  await main.locator("h1").first().waitFor({ state: "visible" });
  await page.locator('script[type="module"][src]').evaluate(async (script) => {
    await import((script as HTMLScriptElement).src);
  });
  const pendingText = main.getByText(pending).filter({ visible: true });
  await pendingText.first().waitFor({ state: "hidden" });

  const images: Awaited<ReturnType<typeof viewport>>["images"] = [];
  let overflow = false;
  let top: number | null = 0;

  while (top !== null) {
    const frame = await viewport(page, top);
    images.push(...frame.images);
    overflow ||= frame.overflow;
    if (frame.next !== null && frame.next <= top) {
      throw new Error(`A rolagem de ${path} parou em ${top}px.`);
    }

    top = frame.next;
  }

  const heading = await main.locator("h1").allTextContents();
  const status = response?.status();

  const loading = await pendingText.allTextContents();

  const issues = [];
  const expected = name === "ausente" ? 404 : 200;

  if (status !== expected) {
    issues.push(`HTTP ${status} (esperado ${expected})`);
  }

  if (!heading.some((title) => title.trim())) {
    issues.push("sem título");
  }

  if (overflow) {
    issues.push("transbordamento horizontal");
  }

  const missing = images.filter((image) => !image.loaded);

  issues.push(...missing.map((image) => `imagem ausente: ${image.source}`));
  issues.push(...errors, ...loading);

  return issues;
}
