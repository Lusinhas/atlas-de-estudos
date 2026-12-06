import { expect, test } from "@playwright/test";
import { discover } from "~/appearance/parity/discovery";
import { canNavigate, perform } from "~/appearance/parity/exploration/actions";
import { back, inventory, replay } from "~/appearance/parity/exploration/state";
import { stableSurface } from "./index";

test("o clique de navegação libera a medição antes da chegada retida", async ({
  page,
}) => {
  const origin = "http://127.0.0.1:18482";
  const held = Promise.withResolvers<void>();
  const release = Promise.withResolvers<void>();
  await page.route(`${origin}/`, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<div role="listbox" aria-label="Opções"><a style="display:block;text-align:center" href="/aula">Ler aula</a></div>',
    }),
  );
  await page.route(`${origin}/aula`, async (route) => {
    held.resolve();
    await release.promise;
    await route.fulfill({ contentType: "text/html", body: "<h1>Aula</h1>" });
  });
  await page.goto(origin);
  const controls = await discover(page);
  const container = controls.find((control) => control.role === "listbox");
  if (!container) throw new Error("Contêiner interativo ausente.");
  expect(await canNavigate(container, "focus")).toBe(false);
  const navigation = await canNavigate(container, "click");
  expect(navigation).toBe(true);

  try {
    await Promise.all([
      held.promise,
      perform(container, "click", undefined, navigation),
    ]);
    expect(page.url()).toBe(`${origin}/`);
  } finally {
    release.resolve();
  }

  await expect(page.getByRole("heading", { name: "Aula" })).toBeVisible();
  await expect(page).toHaveURL(`${origin}/aula`);
});

test("o estado e os controles vêm da mesma apresentação após a hidratação", async ({
  page,
}) => {
  await page.route("http://localhost/", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<main><h1>Conta</h1></main>",
    }),
  );
  await page.goto("http://localhost/");

  let passes = 0;
  const settled = await stableSurface(page, async () => {
    const controls = await page.getByRole("button").allTextContents();

    if (passes++ === 0) {
      await page.locator("main").evaluate((main) => {
        const link = document.createElement("button");
        link.textContent = "Abrir";
        main.append(link);
      });
    }

    return controls;
  });

  expect(settled.controls).toEqual(["Abrir"]);
  expect(passes).toBe(2);
});

test("a volta espera a navegação assíncrona entrar no histórico antes de retroceder", async ({
  page,
}) => {
  const address = "http://localhost/caderno";
  await page.route(address, (request) =>
    request.fulfill({ contentType: "text/html", body: "<button>Sincronizar</button>" }),
  );
  await page.goto(address);
  const visits: string[] = [];
  page.on("framenavigated", (frame) => visits.push(new URL(frame.url()).pathname));
  await page.getByRole("button").evaluate((button) => {
    button.onclick = () =>
      setTimeout(() => history.pushState({}, "", "/sincronizar"), 150);
  });
  await page.getByRole("button").click();
  await back(page, "/caderno");
  expect(visits).toEqual(["/sincronizar", "/caderno"]);
  await expect(page).toHaveURL(address);
});

test("o replay aguarda o manipulador da interface antes de acionar o HTML do servidor", async ({
  page,
}) => {
  const origin = "http://127.0.0.1:18481";
  await page.route(`${origin}/dados`, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    await route.fulfill({ json: {} });
  });
  await page.route(`${origin}/`, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<button>Estudar</button><script>
      fetch("/dados").then(() => document.querySelector("button").onclick =
        event => event.currentTarget.textContent = "Continuar")
    </script>`,
    }),
  );
  await page.goto(origin);
  const { controls } = await stableSurface(page, () => discover(page));
  const { locator, source: _source, value: _value, ...control } = controls[0];
  await locator.click();
  const sessions = { reference: page, candidate: page };
  const reached = await inventory(sessions, ["candidate"]);
  const restored = await replay(
    sessions,
    {
      referenceOrigin: origin,
      candidateOrigin: origin,
    },
    {
      path: "/",
      state: reached.id,
      sides: ["candidate"],
      steps: [{ operation: "click", candidate: control }],
      done: [],
    },
  );

  expect(restored.id).toBe(reached.id);
  await expect(page.getByRole("button", { name: "Continuar" })).toBeVisible();
});
