import { type BrowserContext, expect, type Page, test } from "@playwright/test";
import { notebookSite, type Site, seed } from "~/features/notebook/account/site";
import { admit, student } from "~/platform/accounts";
import { lesson } from "~/platform/fixtures";
import {
  accountStores,
  cachedShell,
  guestPacket,
  lessonPacket,
  noteCount,
  type Packet,
  prepare,
  readerFor,
  shelve,
  traces,
} from "./shelf";

test.describe.configure({ timeout: 120_000 });

const empty = "Nenhum conjunto neste aparelho";

let site: Site;
let context: BrowserContext;
let page: Page;
let packet: Packet;
let ana: { id: string; token: string };

test.beforeEach(async ({ browser }, { project }) => {
  const { viewport, hasTouch } = project.use;

  site = await notebookSite();
  context = await browser.newContext({ viewport, hasTouch });
  page = await context.newPage();
  ana = await student(site);
  await download();
});

test.afterEach(async () => {
  await context?.close();
  await site?.close();
});

async function download() {
  await admit(context, site, ana.token);
  await page.goto(`${site.origin}/caderno/sem-rede`);
  await expect(page.getByRole("heading", { name: empty })).toBeVisible();
  await seed(page, [
    {
      collection: "note",
      recordId: "nota:ana",
      value: { title: "Nota da Ana", body: "Só a Ana lê esta nota." },
    },
  ]);
  packet = await lessonPacket(page);
  await shelve(page, `${accountStores}${ana.id}`, packet);
  await page.reload();
  await expect(page.getByRole("link", { name: /^Abrir sem rede/u })).toBeVisible({
    timeout: 30_000,
  });
}

async function signOut() {
  await page.evaluate(() => fetch("/api/student/logout", { method: "POST" }));
  await page.goto(`${site.origin}/entrar`);
  await expect.poll(() => traces(page)).toEqual({ workers: 0, caches: [], stores: [] });
}

test("a conta guarda o leitor sem a sessão e lê offline o que baixou", async () => {
  const shell = await cachedShell(page, readerFor(site.origin, lesson));
  expect(shell).toContain('data-session="none"');
  expect(shell).not.toContain("data-student");
  expect(shell).not.toContain(ana.id);

  await context.setOffline(true);
  const reader = await context.newPage();
  await reader.goto(readerFor(site.origin, lesson));
  await expect(
    reader.getByRole("heading", { name: packet.lesson.lesson.title, level: 1 }),
  ).toBeVisible();
  await expect(reader.locator("html")).toHaveAttribute("data-student", ana.id);
  await reader.close();
  await context.setOffline(false);
});

test("sair da conta apaga o leitor e esconde o caderno nas outras abas", async () => {
  const other = await context.newPage();
  await other.goto(`${site.origin}/caderno`);
  await expect(other.getByRole("heading", { name: "Nota da Ana" })).toBeVisible();

  await signOut();
  await expect(
    other.getByRole("heading", { name: "Entre para usar seu caderno" }),
  ).toBeVisible();
  await other.close();

  await context.setOffline(true);
  const reader = await context.newPage();
  const opened = await reader.goto(readerFor(site.origin, lesson)).then(
    () => true,
    () => false,
  );
  expect(opened).toBe(false);
  await reader.close();
  await context.setOffline(false);
});

test("o leitor de quem visita não mostra nem grava nada da conta", async () => {
  await signOut();
  const before = await noteCount(page, ana.id);
  await shelve(page, "atlas-leituras-offline", guestPacket(packet));
  expect(await prepare(page, lesson)).toBe(true);
  expect(await prepare(page, "visitante")).toBe(true);

  await context.setOffline(true);
  const reader = await context.newPage();
  await reader.goto(readerFor(site.origin, lesson));
  await expect(
    reader.getByText("Este conjunto não está baixado neste aparelho."),
  ).toBeVisible();
  await expect(reader.locator("html")).not.toHaveAttribute("data-student", /./u);

  await reader.goto(readerFor(site.origin, "visitante"));
  await reader.getByRole("radio", { name: /Quatro/u }).check();
  await reader.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(reader.getByText("Resposta correta.")).toBeVisible();
  await expect(
    reader.getByText("Entre para guardar seu progresso no caderno."),
  ).toBeVisible();
  await reader.close();
  await context.setOffline(false);

  expect(await noteCount(page, ana.id)).toBe(before);
});

test("outra conta no mesmo aparelho não encontra as leituras da anterior", async () => {
  await signOut();
  const bia = await student(site);
  await admit(context, site, bia.token);
  await page.goto(`${site.origin}/caderno/sem-rede`);
  await expect(page.getByRole("heading", { name: empty })).toBeVisible();
  expect((await traces(page)).stores).not.toContain(`${accountStores}${ana.id}`);

  await page.goto(readerFor(site.origin, lesson));
  await expect(
    page.getByText("Este conjunto não está baixado neste aparelho."),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-student", bia.id);

  await page.goto(`${site.origin}/caderno`);
  await expect(
    page.getByRole("heading", { name: "Nenhum registro no caderno" }),
  ).toBeVisible();
  await expect(page.getByText("Nota da Ana")).toHaveCount(0);
});
