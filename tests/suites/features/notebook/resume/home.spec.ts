import { expect, type Page, test } from "@playwright/test";
import { notebookSite, seed } from "~/features/notebook/account/site";
import { activity, lesson, mistake, title } from "~/features/notebook/seeds/records";
import { freshPage, pushed } from "~/features/notebook/seeds/sync";
import { admit, student } from "~/platform/accounts";

test.describe.configure({ timeout: 90_000 });

test("um navegador novo espera o caderno da conta antes de listar os estudos", async ({
  page,
  context,
  browser,
}) => {
  const site = await notebookSite();

  try {
    const { token } = await student(site);
    await admit(context, site, token);
    await pushed(page, site);
    const { other, fresh, release } = await freshPage(browser, page, context);

    try {
      await fresh.goto(site.origin);
      const resume = fresh.getByRole("region", { name: "Continuar estudando" });
      const today = fresh.getByRole("region", { name: "Para hoje" });

      await expect(resume).toHaveAttribute("aria-busy", "true");
      await expect(
        resume.getByRole("heading", { name: "Nenhum estudo recente" }),
      ).toHaveCount(0);
      await expect(resume.getByRole("link")).toHaveCount(0);
      await expect(resume.locator(".resume-waiting .empty-tile")).toHaveCSS(
        "width",
        "40px",
      );
      await expect(today).toHaveCount(0);

      release();
      await expect(resume).toHaveAttribute("aria-busy", "false");
      await expect(today).toHaveAttribute("aria-busy", "false");
      await expect(resume.getByRole("link", { name: title })).toHaveAttribute(
        "href",
        lesson.value.href,
      );
      await expect(resume.getByRole("link").filter({ hasText: title })).toHaveCount(1);
      await expect(resume.getByRole("link")).toHaveCount(2);
      await expect(resume.locator(".home-tile")).toHaveCount(2);
      await expect(today.getByRole("link")).toContainText("Erros para revisar");
      await expect(today.locator(".today-row > .home-tile")).toHaveCount(1);
      expect(await columns(fresh)).toHaveLength(1);
      expect(
        await columns(fresh, ".resume-copy, .today-copy, .path-copy"),
      ).toHaveLength(1);
    } finally {
      await other.close();
    }
  } finally {
    await site.close();
  }
});

test("Para hoje desdobra ao chegar sem empurrar as seções num só quadro", async ({
  page,
  context,
}) => {
  const site = await notebookSite();

  try {
    const { token } = await student(site);
    await admit(context, site, token);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(`${site.origin}/caderno`);
    await seed(page, mistake);
    await page.addInitScript(watchToday);

    await page.goto(site.origin);
    const today = page.getByRole("region", { name: "Para hoje" });
    await expect(today.getByRole("link")).toContainText("Erros para revisar");

    const box = await today.evaluate((node) => node.getBoundingClientRect().height);
    const shift = await page.evaluate(() => (window as Watched).shift);

    expect(shift).toBeDefined();
    expect(shift).toBeLessThan(box / 4);
  } finally {
    await site.close();
  }
});

test("na volta ao início, Para hoje já ocupa seu espaço e nada abaixo se move", async ({
  page,
  context,
}) => {
  const site = await notebookSite();

  try {
    const { token } = await student(site);
    await admit(context, site, token);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${site.origin}/caderno`);
    await seed(page, [lesson, ...mistake, review]);

    await page.goto(site.origin);
    const resume = page.getByRole("region", { name: "Continuar estudando" });
    const today = page.getByRole("region", { name: "Para hoje" });
    await expect(today.getByRole("link")).toHaveCount(2);
    await expect(resume.getByRole("link")).toHaveCount(2);
    const hint = (await context.cookies()).find((item) => item.name === "atlas_home");
    expect(hint?.value).toMatch(/^[\w-]{1,8}\.2\.3$/u);

    await page.addInitScript(watchPaths);
    await page.reload();
    await expect(today).toHaveAttribute("aria-busy", "false");
    await expect(resume).toHaveAttribute("aria-busy", "false");
    await expect(today.locator(".today-count")).toHaveText(["1", "1"]);
    await page.waitForTimeout(500);

    const watched = await page.evaluate(() => (window as Watched).tops ?? []);
    expect(watched.length).toBeGreaterThan(0);
    expect(new Set(watched).size, watched.join(" ")).toBe(1);
  } finally {
    await site.close();
  }
});

test("a aula concluída também no treino ocupa uma linha do caderno", async ({
  page,
  context,
}) => {
  const site = await notebookSite();

  try {
    const { token } = await student(site);
    await admit(context, site, token);
    await page.goto(`${site.origin}/caderno`);
    await seed(page, [lesson, activity]);
    await page.reload();

    const records = page.getByRole("region", { name: "Seus registros" });
    const row = records.getByRole("article").filter({ hasText: title });
    await expect(row).toHaveCount(1);
    await expect(row.getByRole("link", { name: /^Abrir conteúdo/u })).toHaveAttribute(
      "href",
      lesson.value.href,
    );
    await expect(records.locator(".sheet-head")).toContainText("1 registro");

    await row.getByRole("button", { name: "Remover registro" }).click();
    const confirmation = page.getByRole("alertdialog");
    await confirmation.getByRole("button", { name: "Remover registro" }).click();
    await expect(
      page.getByRole("heading", { name: "Nenhum registro no caderno" }),
    ).toBeVisible();

    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Nenhum registro no caderno" }),
    ).toBeVisible();
    await expect(records.getByRole("article")).toHaveCount(0);
  } finally {
    await site.close();
  }
});

function columns(page: Page, selector = ".home-tile") {
  return page
    .locator(selector)
    .evaluateAll((tiles) => [
      ...new Set(tiles.map((tile) => Math.round(tile.getBoundingClientRect().left))),
    ]);
}

type Watched = Window & { shift?: number; tops?: number[] };

const review = {
  collection: "setting",
  recordId: "review:plano",
  value: {
    steps: [{ id: "revisao", due: "2026-01-01T12:00:00.000Z", title: "Revisão" }],
  },
};

function watchPaths() {
  const tops: number[] = [];
  const start = performance.now();
  const tick = () => {
    const paths = document.querySelector("section.paths");

    if (paths) {
      tops.push(Math.round(paths.getBoundingClientRect().top + scrollY));
    }

    if (performance.now() - start < 2000) {
      requestAnimationFrame(tick);
    }
  };

  (window as Watched).tops = tops;
  requestAnimationFrame(tick);
}

function watchToday() {
  let before = 0;

  const top = () => {
    const paths = document.querySelector("section.paths");

    return paths ? paths.getBoundingClientRect().top + scrollY : 0;
  };

  const observer = new MutationObserver(() => {
    if (document.querySelector("section.today")) {
      (window as Watched).shift = top() - before;
      observer.disconnect();
    } else {
      before = top();
    }
  });

  observer.observe(document, { childList: true, subtree: true });
}
