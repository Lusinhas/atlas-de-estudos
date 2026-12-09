import { expect } from "@playwright/test";
import { enrol } from "~/platform/accounts";
import { question } from "~/platform/fixtures";
import type { fixture } from "~/platform/hosting";
import { test } from "~/platform/hosting/site";

type Site = Awaited<ReturnType<typeof fixture>>;

test.use({ reducedMotion: "reduce" });

test("a questão aberta do banco percorre a lista filtrada e volta a ela", async ({
  page,
  site,
}) => {
  await addQuestions(site);
  await page.goto(new URL("/questoes?anos=2026", site.origin).href);
  const rows = page.locator("[data-catalog-results] [data-result-key]");
  await expect(rows).toHaveCount(3);
  const order = await rows.evaluateAll((items) =>
    items.map((item) => item.getAttribute("data-result-key")?.split("/").at(-1)),
  );

  await rows.first().getByRole("link").click();
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === `/questoes/${order[0]}` &&
      url.searchParams.get("lista") === "anos=2026",
  );
  const step = page.getByRole("navigation", { name: "Próximo passo" });
  await expect(step).toContainText("Questão 1 de 3 na lista");
  await expect(step.getByRole("link", { name: "Questão anterior" })).toHaveCount(0);

  await step.getByRole("link", { name: "Próxima questão" }).click();
  await expect(page).toHaveURL(new RegExp(`/questoes/${order[1]}\\?lista=`));
  await expect(step).toContainText("Questão 2 de 3 na lista");
  await step.getByRole("link", { name: "Questão anterior" }).click();
  await expect(page).toHaveURL(new RegExp(`/questoes/${order[0]}\\?lista=`));

  const trail = page.getByRole("navigation", { name: "Caminho da página" });
  await expect(trail.getByRole("link", { name: "Banco de questões" })).toHaveAttribute(
    "href",
    `/questoes?anos=2026#q-${order[0]}`,
  );
  await step.getByRole("link", { name: "Voltar à lista" }).click();
  await expect(page).toHaveURL(
    new URL(`/questoes?anos=2026#q-${order[0]}`, site.origin).href,
  );
  await expect(
    page.getByRole("link", { name: /^Remover filtro Ano/ }).filter({ visible: true }),
  ).toHaveCount(1);
  await expect(rows).toHaveCount(3);
});

test("a resposta registrada a partir da lista guarda a prova e o trecho sem o contexto", async ({
  page,
  site,
}) => {
  await enrol(page, site);
  await page.goto(new URL(`/questoes/${question}?lista=anos%3D2026`, site.origin).href);
  await page.getByRole("radio", { name: /B Dois/ }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(page.getByText("Resposta correta", { exact: true })).toBeVisible();

  const saved = await page.evaluate(async () => {
    const name = (await indexedDB.databases())
      .map((item) => item.name ?? "")
      .find((item) => item.startsWith("atlas-vivo:student:"));
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open(name ?? "");
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const all = await new Promise<{ value?: Record<string, unknown> }[]>((resolve) => {
      const request = db.transaction("records").objectStore("records").getAll();
      request.onsuccess = () => resolve(request.result);
    });
    db.close();
    return all.map((record) => record.value ?? {}).filter((value) => value.url);
  });

  expect(saved.map((value) => value.url)).toContain(`/questoes/${question}`);
  expect(JSON.stringify(saved.map((value) => value.url))).not.toContain("lista");
  expect(saved[0]).toMatchObject({
    exam: "BL 2026",
    number: 1,
    excerpt: "Qual é a razão entre vinte e dez?",
  });
});

test("o próximo passo da questão junta anterior e próxima numa linha a partir de 1024 px", async ({
  page,
  site,
}, { project }) => {
  await addQuestions(site);
  const phone = project.name === "celular";
  await page.setViewportSize(
    phone ? { width: 320, height: 640 } : { width: 1024, height: 800 },
  );
  await page.goto(new URL("/questoes/segunda?lista=anos%3D2026", site.origin).href);

  const step = page.getByRole("navigation", { name: "Próximo passo" });
  await expect(step.getByRole("heading", { name: "Próximo passo" })).toBeVisible();
  const [back, previous, next] = await Promise.all(
    ["Voltar à lista", "Questão anterior", "Próxima questão"].map((name) =>
      step.getByRole("link", { name }).boundingBox(),
    ),
  );
  if (!back || !previous || !next) {
    throw new Error("O próximo passo deve mostrar as três ações.");
  }

  expect(Math.abs(previous.y - next.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(previous.height - next.height)).toBeLessThanOrEqual(1);
  expect(previous.x + previous.width).toBeLessThanOrEqual(next.x + 1);
  if (phone) {
    expect(back.y).toBeGreaterThanOrEqual(next.y + next.height);
    expect(Math.abs(previous.width - next.width)).toBeLessThanOrEqual(1);
  } else {
    expect(
      Math.abs(back.y + back.height / 2 - (next.y + next.height / 2)),
    ).toBeLessThanOrEqual(1);
    expect(back.x + back.width).toBeLessThan(previous.x);
    const [icon, heading] = await Promise.all([
      step.getByRole("link", { name: "Voltar à lista" }).locator("svg").boundingBox(),
      step.getByRole("heading", { name: "Próximo passo" }).boundingBox(),
    ]);
    expect(Math.abs((icon?.x ?? 0) - (heading?.x ?? 0))).toBeLessThanOrEqual(2);
  }

  const overflow = await step.evaluate((node) => node.scrollWidth - node.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

async function addQuestions(site: Site) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const copy = db.prepare(`INSERT INTO questions (
      id, exam_id, number, subject_id, statement, statement_text, answer, metadata,
      created_at
    ) SELECT ?1, exam_id, ?2, subject_id, statement, statement_text, answer, metadata,
      created_at FROM questions WHERE id = ?3`);
  await db.batch([
    copy.bind("segunda", 2, question),
    copy.bind("terceira", 3, question),
  ]);
}
