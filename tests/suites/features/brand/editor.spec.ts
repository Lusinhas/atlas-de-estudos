import { type Browser, expect, type Page } from "@playwright/test";
import { enterTeam } from "~/features/entry/team/session";
import { test } from "~/platform/hosting/site";
import {
  brand,
  custom,
  drawIcon,
  type Saved,
  type Site,
  savedIdentity,
} from "./support";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a administração troca o nome e o ícone e a marca muda em todo o site", async ({
  browser,
  page,
  site,
}) => {
  test.setTimeout(120_000);
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/identidade`);

  const saved = await editIdentity(page);

  await test.step("a própria página adota a identidade salva", async () => {
    await expect(page.locator(".toast")).toContainText("Identidade salva.");
    await expect(brand(page)).toHaveAccessibleName(`${custom.name}, início`);
    await expect(brand(page)).toContainText(custom.shortName);
    await expect(brand(page).locator("img")).toHaveAttribute("src", iconUrl(saved));
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
      "href",
      iconUrl(saved),
    );
    await expect(page).toHaveTitle(
      `Identidade do site · Área editorial · ${custom.name}`,
    );
    await expect(page.getByText("Identidade personalizada em uso")).toBeVisible();
  });

  await test.step("o painel e o menu de configurações conservam o que foi salvo", async () => {
    await page.reload();
    await expect(page.getByRole("textbox", { name: "Nome completo" })).toHaveValue(
      custom.name,
    );
    await expect(page.getByRole("textbox", { name: "Nome curto" })).toHaveValue(
      custom.shortName,
    );
    await expect(page.locator(".settings-nav .settings-back")).toHaveText(
      `Voltar ao ${custom.shortName}`,
    );
  });

  await checkHome(page, site.origin, saved);
  await checkDocuments(page, site.origin, saved);
  await checkWithoutScript(browser, site.origin);
  await checkPublicBar(browser, site, saved);
});

async function editIdentity(page: Page) {
  const panel = page.getByRole("region", { name: "Nome e ícone do site" });
  const save = panel.getByRole("button", { name: "Salvar identidade" });
  const preview = (caption: string) => panel.getByRole("figure", { name: caption });

  await expect(
    page.getByRole("heading", { name: "Identidade do site", level: 1 }),
  ).toBeVisible();
  await expect(panel.getByText("Nome e ícone padrão em uso")).toBeVisible();
  await expect(save).toHaveAttribute("aria-disabled", "true");
  await panel.getByRole("textbox", { name: "Nome completo" }).fill(custom.name);
  await panel.getByRole("textbox", { name: "Nome curto" }).fill(custom.shortName);
  await panel.getByLabel("Escolher imagem").setInputFiles(await drawIcon(page));

  await expect(preview("Barra superior")).toContainText(custom.shortName);
  await expect(preview("Barra superior").locator("img")).toHaveAttribute(
    "src",
    /^blob:/,
  );
  await expect(preview("Aba do navegador")).toContainText(
    `Biblioteca de aulas · ${custom.name}`,
  );
  await expect(preview("Tela inicial do celular")).toContainText(custom.shortName);
  await expect(panel.getByText("Alterações ainda não salvas")).toBeVisible();

  const { sent, saved } = await savedIdentity(page, () => save.click());

  expect(sent).toMatchObject({ ...custom, icon: { upload: expect.any(String) } });
  expect(saved).toMatchObject({ ...custom, icon: { width: 480, height: 480 } });

  return saved;
}

async function checkHome(page: Page, origin: string, saved: Saved) {
  await test.step("o Início mostra o nome, o ícone e os textos com o nome curto", async () => {
    await page.goto(origin);
    await expect(page).toHaveTitle(
      `${custom.name} · Aulas, questões e provas de vestibular`,
    );
    await expect(brand(page).locator(".brand-name")).toHaveText(custom.shortName);
    await expect(page.locator('meta[name="application-name"]')).toHaveAttribute(
      "content",
      custom.name,
    );
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
      "content",
      custom.name,
    );
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
      "href",
      iconUrl(saved),
    );
    await expect(
      page.getByRole("link", { name: `Conhecer o ${custom.shortName}` }),
    ).toBeVisible();
    await expect(
      page.getByRole("region", { name: `Sobre o ${custom.shortName}` }),
    ).toBeVisible();
    await expect(page.locator(".mast .search-open")).toHaveAttribute(
      "aria-label",
      `Buscar no ${custom.shortName}`,
    );
  });

  await test.step("no trilho e na gaveta a marca continua com o ícone", async () => {
    const collapse = page.getByRole("button", { name: "Recolher menu" });

    if (await collapse.isVisible()) {
      await collapse.click();
      await expect(page.locator("html")).toHaveAttribute("data-menu", "collapsed");
    } else {
      await page.getByRole("button", { name: "Abrir menu" }).click();
      await expect(page.locator("#secoes")).toBeVisible();
      await page.keyboard.press("Escape");
    }

    await expect(brand(page).locator("img")).toBeVisible();
    await expect(brand(page).locator("img")).toHaveAttribute("src", iconUrl(saved));
  });
}

async function checkDocuments(page: Page, origin: string, saved: Saved) {
  await test.step("o manifesto, o ícone, a documentação e o leitor usam a identidade", async () => {
    const manifest = await (
      await page.request.get(`${origin}/manifest.webmanifest`)
    ).json();
    const icon = await page.request.get(`${origin}${iconUrl(saved)}`);

    expect(manifest).toMatchObject({
      name: custom.name,
      short_name: custom.shortName,
      icons: [{ src: iconUrl(saved), sizes: "480x480" }],
    });
    expect(icon.status()).toBe(200);
    expect(icon.headers()["content-type"]).toBe("image/png");

    await page.goto(`${origin}/api/docs`);
    await expect(page).toHaveTitle(`Documentação da API · ${custom.name}`);
    await expect(brand(page)).toHaveAccessibleName(`${custom.name}, início`);
    await expect(page.locator("#swagger-ui .info .title")).toContainText(
      `API do ${custom.name}`,
    );

    await page.goto(`${origin}/caderno/sem-rede/leitor.html`);
    const reader = page.locator(".nb-readerbar");
    await expect(reader.locator(".brand img")).toHaveAttribute("src", iconUrl(saved));
    await expect(reader.locator(".brand")).toHaveText(custom.shortName);
    await expect(reader.getByRole("link")).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: "Nenhuma aula baixada neste aparelho" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Baixar aulas para estudar sem rede" }),
    ).toHaveAttribute("href", "/caderno/sem-rede");
  });
}

async function checkWithoutScript(browser: Browser, origin: string) {
  await test.step("o HTML sem JavaScript já traz o nome configurado", async () => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const visitor = await context.newPage();

    try {
      await visitor.goto(origin);
      await expect(visitor).toHaveTitle(
        `${custom.name} · Aulas, questões e provas de vestibular`,
      );
      await expect(brand(visitor).locator(".brand-name")).toHaveText(custom.shortName);
    } finally {
      await context.close();
    }
  });
}

async function checkPublicBar(browser: Browser, site: Site, saved: Saved) {
  await test.step("a barra pública e a janela de acesso usam a identidade", async () => {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare("UPDATE student_settings SET access_required = 1 WHERE id = 1")
      .run();
    const context = await browser.newContext();
    const visitor = await context.newPage();

    try {
      await expect(async () => {
        await visitor.goto(site.origin);
        await expect(visitor.locator(".mast-public-links")).toHaveAttribute(
          "aria-label",
          `Seções do ${custom.shortName}`,
          { timeout: 1000 },
        );
      }).toPass({ timeout: 20_000 });
      const bar = visitor.getByRole("banner");
      await expect(brand(visitor).locator("img")).toHaveAttribute(
        "src",
        iconUrl(saved),
      );
      await bar.getByRole("link", { name: "Entrar" }).click();
      await expect(
        visitor.getByRole("dialog", { name: `Entrar no ${custom.shortName}` }),
      ).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

function iconUrl(saved: Saved) {
  return saved.icon?.url ?? "";
}
