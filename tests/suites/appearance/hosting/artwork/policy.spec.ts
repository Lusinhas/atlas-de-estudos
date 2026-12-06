import { expect, test } from "@playwright/test";
import { explore } from "~/appearance/parity/exploration";
import { openPage } from "~/appearance/parity/session";

const illustration = "https://cdn-icons-png.flaticon.com/512/7139/7139107.png";
const absent = "https://cdn-icons-png.flaticon.com/512/0/0.png";
const hash = "ed1f0bbd4c0e7930996764ef9155f30765b936ed378168f64e9c414f3d5e384b";

test("a exploração serve a ilustração verificada e bloqueia imagens desconhecidas", async ({
  browser,
}, info) => {
  const { viewport, hasTouch } = info.project.use;
  if (!viewport) {
    throw new Error("Informe o tamanho da tela do projeto.");
  }

  let outbound = 0;
  const external = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch() {
      outbound++;
      return new Response();
    },
  });
  const markup = `<main><h1>Acervo</h1><img src="${illustration}" alt="Estudante">
    <img src="${absent}" alt=""><img src="${external.url}" alt=""></main>`;
  const local = () =>
    Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      fetch: () => new Response(markup, { headers: { "Content-Type": "text/html" } }),
    });
  const left = local();
  const right = local();

  try {
    for (const mode of ["disposable", "public"] as const) {
      const [reference, candidate] = await Promise.all(
        [left, right].map(async (host) =>
          mode === "public"
            ? (await openPage(browser, host.url.origin, viewport, ["/"])).page
            : browser.newPage({ viewport, hasTouch }),
        ),
      );
      const received = reference.waitForResponse(illustration);
      try {
        const report = await explore(
          { reference, candidate },
          {
            mode,
            paths: ["/"],
            referenceOrigin: left.url.origin,
            candidateOrigin: right.url.origin,
            authorize: () => true,
            limits: { states: 1, actions: 1, milliseconds: 10_000 },
            output: info.outputPath(mode),
            observeAction: async (_page, act) => act(),
            compareMotion: () => [],
            compareLayout: async () => ({ issues: [] }),
          },
        );
        const image = await received;
        const bytes = await image.body();
        expect(new Bun.CryptoHasher("sha256").update(bytes).digest("hex")).toBe(hash);
        for (const page of [reference, candidate]) {
          if (mode === "public") {
            await page.reload();
          }

          const loaded = await page.evaluate(() =>
            [...document.images].map((element) => element.naturalWidth),
          );
          expect(loaded).toEqual([512, 0, 0]);
        }

        expect(report.network).toEqual([]);
        expect(report.denied).toEqual(
          expect.arrayContaining([
            { side: "reference", method: "GET", path: "[externo]" },
            { side: "candidate", method: "GET", path: "[externo]" },
          ]),
        );
        expect(outbound).toBe(0);
      } finally {
        await Promise.all([reference.context().close(), candidate.context().close()]);
      }
    }
  } finally {
    await Promise.all([left.stop(true), right.stop(true), external.stop(true)]);
  }
});
