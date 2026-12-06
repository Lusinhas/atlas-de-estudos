import { type Browser, expect, type TestInfo, test } from "@playwright/test";
import { type ExplorationOptions, explore } from "~/appearance/parity/exploration";
import { route } from "~/appearance/parity/exploration/state";

async function pages(browser: Browser, info: TestInfo) {
  const { viewport, hasTouch } = info.project.use;
  const options = { viewport, hasTouch, serviceWorkers: "block" as const };
  const [reference, candidate] = await Promise.all([
    browser.newPage(options),
    browser.newPage(options),
  ]);
  return { reference, candidate };
}

function host(changed: boolean) {
  return Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      const next = new URL(request.url).pathname === "/destino";
      const markup = next
        ? "<h1>Destino da escolha</h1>"
        : `
        <h1>Exercício</h1><button id="show">Abrir</button>
        <script>
          show.onclick = () => {
            const choice = document.createElement("select");
            choice.setAttribute("aria-label", "Escolha");
            choice.add(new Option("Inicial", "a"));
            choice.add(new Option("Final", "b"));
            show.replaceWith(choice);
            choice.onchange = () => {
              if (choice.value === "b") {
                const link = document.createElement("a");
                link.href = "/destino";
                link.textContent = "Continuar";
                choice.replaceWith(link);
              }
            };
          };
        </script>`;
      return new Response(
        `<!doctype html><main style="color:${changed && next ? "red" : "blue"}">${markup}</main>`,
        { headers: { "content-type": "text/html; charset=utf-8" } },
      );
    },
  });
}

test("a exploração retoma a fila, acha controles criados no caminho e acusa o efeito divergente", async ({
  browser,
}, info) => {
  test.setTimeout(150000);
  const left = host(false);
  const right = host(true);
  const { reference, candidate } = await pages(browser, info);
  const options: ExplorationOptions<string> = {
    paths: ["/"],
    referenceOrigin: left.url.origin,
    candidateOrigin: right.url.origin,
    mode: "disposable",
    output: info.outputDir,
    limits: { states: 10, actions: 1, milliseconds: 120000 },
    async observeAction(_page, act) {
      await act();
      return "observado";
    },
    compareMotion: () => [],
    async compareLayout(a, b) {
      const [first, second] = await Promise.all(
        [a, b].map((page) =>
          page.locator("main").evaluate((node) => getComputedStyle(node).color),
        ),
      );
      return { issues: first === second ? [] : ["A cor do destino mudou"] };
    },
  };
  try {
    const sessions = { reference, candidate };
    const first = await explore(sessions, options);
    expect(first.complete).toBe(false);
    expect(first.pending.length).toBeGreaterThan(0);
    const checkpoint = new AbortController();
    const report = await explore(sessions, {
      ...options,
      signal: checkpoint.signal,
      async onProgress(progress) {
        if (
          progress.actions.some(
            (entry) => entry.step.operation === "back" && entry.outcome === "compared",
          )
        ) {
          checkpoint.abort();
        }
      },
      resume: first,
      limits: { ...options.limits, actions: 100 },
    });
    expect(report.stopped).toBe("interrupção");
    expect(report.pending.length).toBeGreaterThan(0);
    expect(report.blocked).toEqual([]);
    expect(report.actions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          step: expect.objectContaining({
            operation: "select",
            reference: expect.objectContaining({ value: ["b"] }),
          }),
        }),
        expect.objectContaining({
          step: expect.objectContaining({
            operation: "click",
            reference: expect.objectContaining({ name: "Continuar" }),
          }),
        }),
      ]),
    );
    expect(report.actions).toContainEqual(
      expect.objectContaining({
        step: expect.objectContaining({ operation: "back" }),
        routes: { reference: "/", candidate: "/" },
      }),
    );
    expect(report.destinations).toContain("reference /destino");
    expect(
      report.issues.some((reason) => reason.includes("A cor do destino mudou")),
    ).toBe(true);
  } finally {
    await Promise.all([reference.close(), candidate.close()]);
    await Promise.all([left.stop(true), right.stop(true)]);
  }
});

test("a exploração pública segue os controles exclusivos e mantém a gravação fora do servidor", async ({
  browser,
}, info) => {
  test.setTimeout(150000);
  const sessions = await pages(browser, info);
  let receivedWrites = 0;
  function origin(exclusive: boolean) {
    return Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      fetch(request) {
        if (request.method !== "GET") {
          receivedWrites++;
        }

        const path = new URL(request.url).pathname;
        if (path === "/indisponivel") {
          return new Response(null, { status: 503 });
        }

        const button = exclusive
          ? `<button onclick="this.textContent='Detalhe exclusivo'; this.onclick=() => { this.remove(); fetch('/indisponivel'); fetch('/mudanca',{method:'POST'}).catch(() => {}) }">Ver opções</button>`
          : "";
        const markup =
          path === "/admin"
            ? "<h1>Administração</h1>"
            : `<h1>Leitura</h1><a href="/admin">Entrar</a>${button}`;
        return new Response(`<!doctype html><main>${markup}</main>`, {
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      },
    });
  }

  const left = origin(false);
  const right = origin(true);
  try {
    const checkpoint = new AbortController();
    const report = await explore(sessions, {
      signal: checkpoint.signal,
      async onProgress(progress) {
        if (
          progress.deferred.some((reason) =>
            reason.includes("requisição POST bloqueada"),
          )
        ) {
          checkpoint.abort();
        }
      },
      paths: ["/"],
      referenceOrigin: left.url.origin,
      candidateOrigin: right.url.origin,
      mode: "public",
      authorize: () => true,
      output: info.outputDir,
      limits: { states: 12, actions: 64, milliseconds: 120000 },
      observeAction: async (_page, act) => {
        await act();
      },
      compareMotion: () => [],
      compareLayout: async () => ({ issues: [] }),
    });
    expect(report.blocked).toEqual([]);
    expect(report.complete).toBe(false);
    expect(report.actions).toContainEqual(
      expect.objectContaining({
        outcome: "unpaired",
        step: expect.objectContaining({
          operation: "click",
          candidate: expect.objectContaining({ name: "Detalhe exclusivo" }),
        }),
      }),
    );
    expect(report.actions).toContainEqual(
      expect.objectContaining({
        outcome: "compared",
        step: expect.objectContaining({
          operation: "click",
          candidate: expect.objectContaining({ name: "Entrar" }),
        }),
        routes: { reference: "/admin", candidate: "/admin" },
      }),
    );
    expect(report.deferred).toContain(
      "candidate requisição POST bloqueada pela política de exploração",
    );
    expect(report.network?.filter((request) => request.method === "POST")).toEqual([]);
    expect(report.network).toContainEqual({
      side: "candidate",
      method: "GET",
      path: "/indisponivel",
      status: 503,
    });
    expect(receivedWrites).toBe(0);
  } finally {
    await Promise.all([sessions.reference.close(), sessions.candidate.close()]);
    await Promise.all([left.stop(true), right.stop(true)]);
  }
});

test("uma página sem controles compara a apresentação inicial e conclui sua fila", async ({
  browser,
}, info) => {
  const reference = host(false);
  const candidate = host(false);
  const sessions = await pages(browser, info);
  try {
    const report = await explore(sessions, {
      paths: ["/destino"],
      referenceOrigin: reference.url.origin,
      candidateOrigin: candidate.url.origin,
      mode: "disposable",
      output: info.outputDir,
      limits: { states: 1, actions: 2, milliseconds: 10000 },
      async observeAction(_page, act) {
        await act();
      },
      compareMotion: () => [],
      async compareLayout(left, right) {
        const titles = await Promise.all(
          [left, right].map((page) => page.locator("h1").textContent()),
        );
        return {
          issues: titles[0] && titles[0] === titles[1] ? [] : ["Títulos diferentes"],
        };
      },
    });
    expect(report.issues).toEqual([]);
    expect(report.complete).toBe(true);
    expect(report.states).toContainEqual(
      expect.objectContaining({
        controls: 0,
        evidence: expect.stringContaining("initial-"),
      }),
    );
  } finally {
    await Promise.all([sessions.reference.close(), sessions.candidate.close()]);
    await Promise.all([reference.stop(true), candidate.stop(true)]);
  }
});

test("a fila preserva âncoras de leitura e recusa fragmentos ou retornos que carregam credenciais", () => {
  const origin = "http://localhost";
  expect(route(`${origin}/aulas#conteudo`)).toBe("/aulas#conteudo");
  for (const path of [
    "/?conta=recuperar#amostra",
    "/verificar-email#amostra",
    "/?next=%2Fdestino%3Ftoken%3Damostra",
    "/?busca=aluno%40example.invalid",
  ]) {
    expect(() => route(origin + path)).toThrow("destino com parâmetros pessoais");
  }
});

for (const reason of ["interrupção", "tempo"] as const) {
  test(`preserva o menu da ação interrompida por ${reason}`, async ({
    browser,
  }, info) => {
    const reference = host(false);
    const candidate = host(false);
    const sessions = await pages(browser, info);
    const deadline = new AbortController();
    const paused = Promise.withResolvers<void>();
    let began = false;
    try {
      const report = await explore(sessions, {
        paths: ["/"],
        referenceOrigin: reference.url.origin,
        candidateOrigin: candidate.url.origin,
        mode: "disposable",
        output: info.outputDir,
        limits: { states: 3, actions: 3, milliseconds: 6000 },
        signal: deadline.signal,
        async observeAction() {
          began = true;
          if (reason === "interrupção") {
            deadline.abort();
          }

          await paused.promise;
        },
        compareMotion: () => [],
        compareLayout: async () => ({ issues: [] }),
      });

      expect(began).toBe(true);
      expect(report.stopped).toBe(reason);
      expect(report.actions).toEqual([]);
      expect(report.blocked).toEqual([]);
      expect(report.issues).toEqual([]);
      expect(report.pending).toHaveLength(1);
      expect(report.pending[0].remaining).toBeGreaterThan(0);
      expect(report.pending[0].done).toEqual([]);
    } finally {
      paused.resolve();
      await Promise.allSettled([
        sessions.reference.close(),
        sessions.candidate.close(),
      ]);
      await Promise.all([reference.stop(true), candidate.stop(true)]);
    }
  });
}
