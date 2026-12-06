import { expect, type Page, test } from "@playwright/test";
import { compareFrames } from "~/appearance/footage";
import { compareMotion, observeAction } from "~/appearance/movement";
import { navigationRequests } from "./requests";

test("preserva a saída antes da resposta no roteador e na troca de documento", async ({
  browser,
}, info) => {
  const traces = await Promise.all(
    [false, true].map(async (client) => {
      const page = await browser.newPage();
      try {
        await fixture(page, client);
        return await observeAction(
          page,
          () => page.getByRole("link").click(),
          true,
          true,
        );
      } finally {
        await page.close();
      }
    }),
  );

  for (const trace of traces) {
    const leave = trace.departure?.tracks.find((track) => track.property === "x");
    expect(leave?.duration).toBe(200);
    expect(leave?.samples.at(-1)).toBeCloseTo(40, 1);
  }

  expect(compareMotion(traces[0], traces[1])).toEqual([]);
  const footage = await compareFrames(traces[0], traces[1], info.outputPath("filme"));
  expect(footage.frames.length).toBeGreaterThan(5);
  expect("departure" in footage).toBe(true);
  if ("departure" in footage) {
    const exit = footage.departure;
    expect(exit.frames.length + exit.unpaired.length).toBeGreaterThan(5);
  }
});

test("compara a espera visível quando só um roteador consulta o servidor", () => {
  const still = { times: [0, 100, 200], tracks: [] };
  const cached = { ...still, departure: still };
  expect(compareMotion(still, cached)).toEqual([]);

  const bar = {
    target: "div",
    property: "scaleX",
    duration: 200,
    samples: [0, 0.5, 1],
  };
  const loading = { ...still, departure: { ...still, tracks: [bar] } };
  expect(compareMotion(still, loading).join(" ")).toContain("scaleX");
});

async function fixture(page: Page, client: boolean) {
  const origin = "http://127.0.0.1:19049";
  const content = "<main>Destino</main>";
  await page.context().route(`${origin}/**`, (route) => {
    const destination = route.request().url() !== `${origin}/`;
    return route.fulfill({
      contentType: "text/html",
      body: destination ? content : '<a href="/next">Ir</a><aside>Saída</aside>',
    });
  });
  await page.goto(origin);

  await page.evaluate(
    ({ client, content }) => {
      document.querySelector("a")?.addEventListener("click", async (event) => {
        document
          .querySelector("aside")
          ?.animate(
            [{ transform: "translateX(0)" }, { transform: "translateX(40px)" }],
            { duration: 200, fill: "both" },
          );

        if (client) {
          event.preventDefault();
          await fetch("/next.data");
          history.pushState({}, "", "/next");
          document.body.innerHTML = content;
        }
      });
    },
    { client, content },
  );
}

test("a leitura de chegada espera o documento do curso que substitui o Início", async ({
  page,
}) => {
  const origin = "http://127.0.0.1:19049";
  const routes: Record<string, string> = {
    "/": '<main><a href="/curso">Abrir curso</a></main>',
    "/curso":
      '<script>location.replace("/curso/aula")</script><script src="/pendente.js"></script>',
    "/curso/aula": "<main><h1>Frações</h1><aside>Chegada</aside></main>",
  };
  await page.route(`${origin}/**`, async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/pendente.js") {
      await route.abort();
      return;
    }

    await route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: routes[path],
    });
  });
  await page.goto(origin);

  const trace = await observeAction(
    page,
    () => page.getByRole("link", { name: "Abrir curso" }).click(),
    true,
    true,
  );

  await expect(page).toHaveURL(`${origin}/curso/aula`);
  await expect(page.getByRole("heading", { name: "Frações" })).toBeVisible();
  expect(trace.departure?.times.length).toBeGreaterThan(5);
  expect(trace.times.length).toBeGreaterThan(5);
});

test("framenavigated sozinho ainda não permite avaliar o curso em carregamento", async ({
  page,
}) => {
  const origin = "http://127.0.0.1:19049";
  const requested = Promise.withResolvers<void>();
  const allow = Promise.withResolvers<void>();
  await page.route(`${origin}/**`, async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/curso.js") {
      requested.resolve();
      await allow.promise;
      return route.fulfill({ contentType: "text/javascript", body: "void 0;" });
    }

    return route.fulfill({
      contentType: "text/html",
      body:
        path === "/"
          ? '<a href="/curso">Ver curso</a>'
          : '<script defer src="/curso.js"></script><main>Curso carregado</main>',
    });
  });
  await page.goto(origin);

  const session = await page.context().newCDPSession(page);
  const gate = await navigationRequests(page, session);
  const click = page.getByRole("link").click();
  try {
    await gate.pending;
    const arrival = gate.arrive();
    await requested.promise;
    const next = await Promise.race([
      arrival.then(() => "pronto"),
      Bun.sleep(150).then(() => "carregando"),
    ]);
    expect(next).toBe("carregando");

    allow.resolve();
    await Promise.all([click, arrival]);
    await expect(page.getByRole("main")).toHaveText("Curso carregado");
  } finally {
    allow.resolve();
    await gate.close();
    await click;
    await session.detach();
  }
});

test("a chegada distingue uma navegação que perdeu a resposta", async ({ page }) => {
  const origin = "http://127.0.0.1:19049";
  await page.route(`${origin}/`, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<a href="/curso">Ver curso</a>',
    }),
  );
  await page.route(`${origin}/curso`, (route) => route.abort("failed"));
  await page.goto(origin);

  const session = await page.context().newCDPSession(page);
  const gate = await navigationRequests(page, session);
  const click = page.getByRole("link").click();
  try {
    await gate.pending;
    await expect(gate.arrive()).rejects.toThrow("não recebeu resposta");
  } finally {
    await gate.close();
    await Promise.allSettled([click, session.detach()]);
  }
});

test("mede a navegação quando o clique termina antes do envio de uma busca vazia", async ({
  page,
}) => {
  const origin = "http://127.0.0.1:19049";
  await page.route(`${origin}/**`, (route) => {
    const path = new URL(route.request().url()).pathname;
    return route.fulfill({
      contentType: "text/html; charset=utf-8",
      body:
        path === "/redacoes"
          ? `
          <form action="/busca"><input name="busca" type="search">
            <button>Buscar no acervo</button>
          </form>
          <script>
            const form = document.querySelector("form");
            document.querySelector("button").onclick = event => {
              event.preventDefault();
              setTimeout(() => form.requestSubmit(), 80);
            };
          </script>`
          : "<main><h1>Busca</h1></main>",
    });
  });
  await page.goto(`${origin}/redacoes`);

  const trace = await observeAction(
    page,
    () =>
      page
        .getByRole("button", { name: "Buscar no acervo" })
        .click({ noWaitAfter: true }),
    true,
    true,
  );
  await expect(page).toHaveURL(`${origin}/busca?busca=`);
  await expect(page.getByRole("heading", { name: "Busca" })).toBeVisible();
  expect(trace.departure?.times.length).toBeGreaterThan(5);
  expect(trace.times.length).toBeGreaterThan(5);
});
