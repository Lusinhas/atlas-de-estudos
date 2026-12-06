import { mkdir, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { type Browser, chromium, type Locator, type Page } from "@playwright/test";
import { fixture } from "~/platform/hosting";
import { chromiumOptions, localOrigin } from "~/platform/hosting/local";
import { pixels, save, writeJson } from "./artifacts";
import {
  editorialPaths,
  missingPath,
  paths,
  questionPath,
  seedAccount,
  seedEditorial,
  seedSupport,
} from "./catalog";
import { account, answers, disclosure } from "./journey";

type View = Awaited<ReturnType<typeof save>>;
type Session = Awaited<ReturnType<typeof seedAccount>>;
type Editorial = Awaited<ReturnType<typeof seedEditorial>>;

const { values } = parseArgs({
  options: {
    current: { type: "string" },
    reference: { type: "string" },
    out: { type: "string" },
    route: { type: "string", multiple: true },
    width: { type: "string", multiple: true },
    "follow-links": { type: "boolean" },
    limit: { type: "string" },
    help: { type: "boolean" },
  },
});

if (values.help) {
  console.log(
    "bun run audit-design [--current URL] [--reference URL] [--route /rota] " +
      "[--width 390] [--out DIRETÓRIO] [--follow-links --limit 200]",
  );
  process.exit(0);
}

const routes = [...new Set(values.route ?? paths)];
const limit = Number(values.limit ?? 200);
const widths = [...new Set(values.width?.map(Number) ?? [320, 390, 768, 1440])];
const current = values.current && localOrigin(values.current);
const reference = values.reference && localOrigin(values.reference);
const output = values.out
  ? resolve(values.out)
  : await mkdtemp(join(tmpdir(), "atlas-design-"));

if (routes.some((path) => !path.startsWith("/") || /^\/\/|\\|#/.test(path))) {
  throw new Error("Informe caminhos relativos ao Atlas, sem fragmentos.");
}
if (widths.some((width) => !Number.isInteger(width) || width < 240 || width > 2560)) {
  throw new Error("Informe larguras inteiras de 240 a 2560 pixels.");
}
if (!Number.isInteger(limit) || limit < 1) {
  throw new Error("Informe um limite inteiro positivo para a exploração de links.");
}

const site = current ? null : await fixture();
const browser = await chromium.launch(chromiumOptions).catch(async (error) => {
  await site?.close();
  throw error;
});

try {
  if (site) {
    await seedSupport(site);
  }

  const session = site && !reference ? await seedAccount(site) : undefined;
  const editorial = site && !reference ? await seedEditorial(site, browser) : [];
  await audit(browser, current || site?.origin || "", session, editorial);
} finally {
  try {
    await browser.close();
  } finally {
    await site?.close();
  }
}

async function audit(
  browser: Browser,
  origin: string,
  session: Session | undefined,
  editorial: Editorial,
) {
  const comparison = await browser.newPage();
  const results = [];
  const scenarios = routes.map((path) => ({ path, editorial: false }));
  if (editorial.length && !values.route) {
    scenarios.push(...editorialPaths.map((path) => ({ path, editorial: true })));
  }

  const discovered = new Set(scenarios.map(({ path }) => path));

  for (const [index, scenario] of scenarios.entries()) {
    const { path } = scenario;
    for (const width of widths) {
      const name = `${String(index + 1).padStart(2, "0")}-${width}`;
      const directory = join(output, name);
      const subject = await visit(
        browser,
        origin,
        path,
        width,
        join(directory, "atual"),
        scenario.editorial ? editorial : session && path === "/conta" ? [session] : [],
      );
      const original = reference
        ? await visit(browser, reference, path, width, join(directory, "referencia"))
        : undefined;
      const changes = original
        ? await compare(comparison, directory, subject.views, original.views)
        : [];

      results.push({
        ...scenario,
        width,
        current: subject,
        reference: original,
        changes,
      });
      const views = [
        ...Object.values(subject.views),
        ...Object.values(original?.views ?? {}),
      ];
      for (const link of views.flatMap((view) => view.links)) {
        if (
          values["follow-links"] &&
          !discovered.has(link) &&
          scenarios.length < limit
        ) {
          scenarios.push({
            path: link,
            editorial: scenario.editorial && link.startsWith("/admin"),
          });
        }

        discovered.add(link);
      }

      const profile = scenario.editorial ? " · equipe" : "";
      console.log(
        `${width}px ${path}${profile} · ${Object.keys(subject.views).length} estados`,
      );
    }
  }

  const report = join(output, "relatorio.json");
  const visited = new Set(scenarios.map(({ path }) => path));
  const unvisited = [...discovered].filter((path) => !visited.has(path)).sort();
  await mkdir(output, { recursive: true });
  await writeJson(report, {
    browser: browser.version(),
    routes: scenarios.length,
    widths,
    total: results.length,
    unvisited,
    results,
  });
  console.log(report);
  if (
    (values["follow-links"] && unvisited.length) ||
    results.some(
      ({ current, reference, changes }) =>
        current.issues.length || reference?.issues.length || changes.length,
    )
  ) {
    process.exitCode = 1;
  }
}

async function visit(
  browser: Browser,
  origin: string,
  path: string,
  width: number,
  directory: string,
  cookies: (Session | Editorial[number])[] = [],
) {
  const issues = new Set<string>();
  const views: Record<string, View> = {};
  const signedIn = path === "/conta" && cookies.length > 0;
  const modes =
    path === questionPath || signedIn
      ? (["no-preference", "reduce"] as const)
      : (["reduce"] as const);

  for (const motion of modes) {
    const page = await browser.newPage({
      locale: "pt-BR",
      timezoneId: "America/Sao_Paulo",
      viewport: { width, height: width < 768 ? 844 : 900 },
      hasTouch: width < 768,
      deviceScaleFactor: 1,
      reducedMotion: motion,
    });
    page.setDefaultTimeout(5_000);
    page.on("pageerror", (error) => issues.add(error.message));
    page.on("response", (response) => {
      const address = new URL(response.url());
      const kind = response.request().resourceType();

      if (
        address.origin === origin &&
        response.status() >= 400 &&
        ["image", "font", "script", "stylesheet"].includes(kind)
      ) {
        issues.add(`Recurso ${address.pathname} retornou HTTP ${response.status()}`);
      }
    });

    try {
      if (cookies.length) {
        await page.context().addCookies(cookies);
      }

      const response = await page.goto(new URL(path, origin).href, { timeout: 15_000 });
      const status = response?.status() ?? 0;
      const expected = path === missingPath ? 404 : 200;
      if (status !== expected) {
        issues.add(`HTTP ${status} em vez de ${expected}`);
      }

      await page.evaluate(() => document.fonts.ready);
      await page.locator("main#conteudo").waitFor();
      const capture = async (stage: string, trace?: unknown, target?: Locator) => {
        const name = `${motion}-${stage}`;
        const view = await save(page, directory, name, { status, trace, target });
        views[name] = view;
        if (view.overflow > 1) {
          issues.add(`${name} excede a largura da tela em ${view.overflow}px`);
        }

        for (const image of view.missingImages) {
          issues.add(`Imagem indisponível ${image}`);
        }
      };

      await capture("inicial");
      await page.keyboard.press("Tab");
      await capture("teclado");
      const support = page.locator("main details > summary").filter({
        hasText: /material de apoio/i,
      });
      if (path === questionPath) {
        await disclosure(page, support.first(), "apoio", capture);
        await answers(page, capture);
      } else if (signedIn) {
        await account(page, capture);
      } else {
        const summary = page.locator("main details > summary:visible").first();
        if (await summary.count()) {
          await disclosure(page, summary, "painel", capture);
        }
      }
    } catch (error) {
      issues.add(`${motion} · ${String(error)}`);
    } finally {
      await page.context().close();
    }
  }

  return { issues: [...issues], views };
}

async function compare(
  page: Page,
  directory: string,
  current: Record<string, View>,
  reference: Record<string, View>,
) {
  const differences = [];
  for (const state of new Set([...Object.keys(current), ...Object.keys(reference)])) {
    const a = current[state];
    const b = reference[state];
    if (!a || !b) {
      differences.push({ state, missing: a ? "referencia" : "atual" });
      continue;
    }

    const fields = (["url", "status", "document", "styling", "motion"] as const).filter(
      (field) => a[field] !== b[field],
    );
    const images =
      a.sha === b.sha
        ? undefined
        : await pixels(
            page,
            `${b.base}.png`,
            `${a.base}.png`,
            join(directory, `${state}-diff.png`),
          );
    const detail =
      a.detail && b.detail && a.detail !== b.detail
        ? await pixels(
            page,
            `${b.base}-detalhe.png`,
            `${a.base}-detalhe.png`,
            join(directory, `${state}-detalhe-diff.png`),
          )
        : undefined;
    if (fields.length || images || detail) {
      differences.push({ state, fields, pixels: images, detail });
    }
  }

  return differences;
}
