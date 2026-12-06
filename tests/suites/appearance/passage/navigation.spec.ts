import { expect, type Page, test } from "@playwright/test";
import { compareMotion, observeAction } from "~/appearance/movement";

test("preserva a saída antes da resposta no roteador e na troca de documento", async ({
  browser,
}) => {
  const traces = await Promise.all(
    [false, true].map(async (client) => {
      const page = await browser.newPage();
      try {
        await fixture(page, client);
        return await observeAction(page, () => page.getByRole("link").click(), true);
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
