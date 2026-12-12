import { expect, type Page } from "@playwright/test";
import type { fixture } from "~/platform/hosting";
import { test } from "~/platform/hosting/site";

type Site = Awaited<ReturnType<typeof fixture>>;

const pilots = [
  ["ohm", "corrente-circuitos-e-consumo-de-energia", "Corrente e consumo", 2],
  ["juros", "exponenciais-juros-e-meia-vida", "Juros e meia-vida", 3],
] as const;

test.use({ reducedMotion: "no-preference" });

test("o laboratório de Ohm troca a previsão, o teste e o circuito com transição", async ({
  page,
  site,
}) => {
  await publishPilots(site);
  await page.goto(`${site.origin}/aulas/matematica/${pilots[0][1]}`);
  await recordSwaps(page);
  const lab = page.getByRole("region", { name: "Experimente a lei de Ohm" });
  const option = lab.locator("fieldset label").first();

  await expect(option).toHaveCSS("transition-property", /color/);
  await lab.getByRole("radio", { name: "Cai pela metade" }).check();
  await lab.getByRole("button", { name: "Registrar previsão e testar" }).click();
  await expect.poll(() => swaps(page)).toEqual(["atlas-swap"]);

  await lab.getByRole("textbox").fill("A corrente cai porque a resistência dobra.");
  await lab.getByRole("button", { name: "Comparar com a explicação" }).click();
  await lab.getByRole("button", { name: "Experimentar outro circuito" }).click();
  await expect.poll(() => swaps(page)).toEqual(["atlas-swap", "atlas-swap"]);
  await expect(
    lab.getByRole("button", { name: "Registrar previsão e testar" }),
  ).toBeVisible();
});

test("a sondagem de juros troca cada passo com transição", async ({ page, site }) => {
  await publishPilots(site);
  await page.goto(`${site.origin}/aulas/matematica/${pilots[1][1]}`);
  await recordSwaps(page);
  const probe = page.getByRole("region", { name: "Antes de estudar juros compostos" });

  await probe.getByRole("button", { name: "Iniciar sondagem" }).click();
  await expect.poll(() => swaps(page)).toHaveLength(1);
  await probe.getByRole("radio").first().check();
  await probe.getByRole("button", { name: "Conferir resposta" }).click();
  await expect.poll(() => swaps(page)).toHaveLength(2);
  await probe.getByRole("button", { name: "Tentar outra questão" }).click();
  await expect.poll(() => swaps(page)).toHaveLength(3);
});

async function publishPilots(site: Site) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const text = JSON.stringify([{ type: "paragraph", text: "Leitura da aula piloto." }]);

  await db.batch(
    pilots.flatMap(([id, slug, title, position]) => [
      db
        .prepare(`
          INSERT INTO lessons (
              id, module_id, slug, title, content, published_at, created_at
          )
          VALUES (?, 'unidade', ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        `)
        .bind(id, slug, title, text),
      db
        .prepare(`
          INSERT INTO course_lessons (course_id, lesson_id, position)
          VALUES ('curso', ?, ?)
        `)
        .bind(id, position),
    ]),
  );
}

function recordSwaps(page: Page) {
  return page.evaluate(() => {
    const start = document.startViewTransition.bind(document);
    const records: string[] = [];

    Object.assign(window, { atlasSwaps: records });
    document.startViewTransition = ((options: StartViewTransitionOptions) => {
      records.push(...(options.types ?? []));

      return start(options);
    }) as typeof document.startViewTransition;
  });
}

function swaps(page: Page) {
  return page.evaluate(
    () => (window as unknown as { atlasSwaps: string[] }).atlasSwaps,
  );
}
