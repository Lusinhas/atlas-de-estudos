import { test as base, expect, type Page } from "@playwright/test";
import { archiveLocation } from "~/appearance/archives/scope";
import type {
  ExplorationOptions,
  ExplorationReport,
  Side,
  Visit,
} from "~/appearance/parity/exploration/contract";
import { exercise, plan } from "~/appearance/parity/exploration/queue";
import { inventory, replay } from "~/appearance/parity/exploration/state";

const options = [
  ["nova", "Banca Nova"],
  ["futura", "Banca Futura"],
];

function host(side: Side) {
  return Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      const url = new URL(request.url);
      if (url.pathname !== "/provas") return new Response(null, { status: 404 });
      const selected = url.searchParams.getAll("instituicoes");
      const candidate = side === "candidate";
      const clear = new URL(url);
      clear.searchParams.delete("instituicoes");
      const rows = options
        .map(([slug, name]) => {
          const target = new URL(clear);
          if (!selected.includes(slug)) target.searchParams.set("instituicoes", slug);
          return candidate
            ? `<label><input type="checkbox" name="instituicoes" value="${slug}" ${selected.includes(slug) ? "checked" : ""}>${name}</label>`
            : `<a href="${target.pathname + target.search}" ${selected.includes(slug) ? 'aria-current="true"' : ""}>${name}</a>`;
        })
        .join("");
      const term = url.searchParams.get("busca") === "mapa" ? "mapa" : "";
      const search = `<input aria-label="Tema" name="busca" value="${term}">`;
      const group = candidate
        ? `<form>${search}<fieldset><legend>Filtrar por instituição</legend><a href="${clear.pathname + clear.search}" ${selected.length ? "" : 'aria-current="true"'}>Todas</a>${rows}<button type="button">Outra ação interna</button></fieldset></form>`
        : `${search}<section aria-labelledby="exam-boards"><h2 id="exam-boards">Escolha uma instituição</h2>${rows}</section>`;
      return new Response(
        `<main><header><h1>Arquivo</h1>${candidate ? '<a href="/simulados">Explorar simulados</a>' : ""}</header>${group}<p id="results">${selected.join(",") || "Todas"}</p><button>Pesquisar</button></main><script>document.addEventListener("change",event=>{if(event.target.type!=="checkbox")return;const f=document.querySelector("form");location.search=new URLSearchParams(new FormData(f)).toString()});</script>`,
        { headers: { "Content-Type": "text/html; charset=utf-8" } },
      );
    },
  });
}

type Archive = {
  origins: Record<Side, string>;
  sessions: Record<Side, Page>;
};

const test = base.extend<{ archive: Archive }>({
  archive: async ({ page }, use) => {
    const other = await page.context().newPage();
    const reference = host("reference");
    const candidate = host("candidate");
    try {
      await use({
        origins: { reference: reference.url.origin, candidate: candidate.url.origin },
        sessions: { reference: page, candidate: other },
      });
    } finally {
      await Promise.all([other.close(), reference.stop(true), candidate.stop(true)]);
    }
  },
});

async function setup({ origins, sessions }: Archive, output: string, path = "/provas") {
  const cases: ExplorationOptions<null> = {
    referenceOrigin: origins.reference,
    candidateOrigin: origins.candidate,
    paths: ["/provas"],
    mode: "disposable",
    limits: { states: 20, actions: 20, milliseconds: 30000 },
    output,
    observeAction: async (_page, act) => {
      await act();
      return null;
    },
    compareMotion: () => {
      throw new Error("A representação do seletor mudou.");
    },
    compareLayout: async (left, right) => ({
      issues:
        (await left.locator("#results").textContent()) ===
        (await right.locator("#results").textContent())
          ? []
          : ["O resultado fora do seletor mudou."],
    }),
  };
  const report: ExplorationReport = {
    complete: false,
    blocked: [],
    states: [],
    actions: [],
    issues: [],
    deferred: [],
    limitations: [],
    destinations: [],
    pending: [],
  };
  const visit: Visit = {
    path,
    sides: ["reference", "candidate"],
    steps: [],
    done: [],
  };
  await Promise.all(
    visit.sides.map((side) => sessions[side].goto(new URL(path, origins[side]).href)),
  );
  return { sessions, cases, report, visit };
}

const scenarios = [
  {
    name: "o hover da banca compara qualquer alteração fora do painel",
    side: "candidate",
    op: "hover",
    slug: "nova",
    current: [],
    next: [],
  },
  {
    name: "o link original abre a mesma seleção na candidata e no replay",
    side: "reference",
    op: "click",
    slug: "nova",
    current: [],
    next: ["nova"],
  },
  {
    name: "a primeira banca ativa um filtro sem esconder os controles vizinhos",
    side: "candidate",
    op: "click",
    slug: "nova",
    current: [],
    next: ["nova"],
  },
  {
    name: "selecionar mais uma banca mantém a escolha anterior e pode ser reproduzido",
    side: "candidate",
    op: "click",
    slug: "futura",
    current: ["nova"],
    next: ["nova", "futura"],
  },
  {
    name: "Todas limpa as duas instituições e mantém os resultados comparáveis",
    side: "candidate",
    op: "click",
    slug: "",
    current: ["nova", "futura"],
    next: [],
  },
] as const;
for (const { name, side, op, slug, current, next } of scenarios) {
  test(name, async ({ archive }, info) => {
    const start = new URL("/provas", archive.origins.reference);
    for (const value of current) start.searchParams.append("instituicoes", value);
    const { sessions, cases, report, visit } = await setup(
      archive,
      info.outputDir,
      start.pathname + start.search,
    );
    const state = await inventory(sessions, visit.sides);
    const menu = await plan(state.controls, visit, cases, report);
    expect(report.issues).toContainEqual(expect.stringContaining("Outra ação interna"));
    expect(
      report.issues.some((issue) => /Banca Nova|Banca Futura|Todas/.test(issue)),
    ).toBe(false);
    const step = menu.find(
      ({ step }) =>
        step.archive?.side === side &&
        step.archive.slug === slug &&
        step.operation === op,
    )?.step;
    if (op === "hover" && info.project.name === "celular") {
      expect(step).toBeUndefined();
      return;
    }

    if (!step?.[side]) throw new Error("A operação aprovada não foi descoberta.");
    const target = state.controls[side]?.find((item) => item.key === step[side]?.key);
    if (op === "hover") {
      await sessions[side]
        .getByRole("checkbox", { name: "Banca Nova" })
        .evaluate((element) =>
          element.addEventListener(
            "mouseenter",
            () => {
              const results = document.querySelector("#results");
              if (results) results.textContent = "Erro fora do seletor";
            },
            { once: true },
          ),
        );
    }

    await exercise(sessions, cases, report, visit, step, { [side]: target });
    const action = report.actions.at(-1);
    expect(action?.outcome, action?.issues.join("\n")).toBe("redesigned");
    expect(action?.issues).toEqual(
      op === "hover" ? ["O resultado fora do seletor mudou."] : [],
    );
    expect(archiveLocation(new URL(sessions.reference.url()))).toBe(
      archiveLocation(new URL(sessions.candidate.url())),
    );
    expect(
      new URL(sessions.candidate.url()).searchParams.getAll("instituicoes").sort(),
    ).toEqual([...next].sort());
    if (action && (side === "reference" || slug === "futura")) {
      const replayed = await replay(sessions, cases, {
        ...visit,
        state: action.next,
        steps: [action.step],
      });
      expect(replayed.id).toBe(action.next);
    }
  });
}

test("rejeita um estado nativo que contradiz a seleção aplicada ao acervo", async ({
  archive,
}, info) => {
  const { sessions, cases, report, visit } = await setup(archive, info.outputDir);
  const restored = await inventory(sessions, visit.sides);
  const menu = await plan(restored.controls, visit, cases, report);
  const focus = menu.find(
    ({ step }) =>
      step.operation === "focus" &&
      step.archive?.side === "candidate" &&
      step.archive.slug === "futura",
  )?.step;
  if (!focus?.candidate) throw new Error("A opção não pode receber foco.");
  const field = restored.controls.candidate?.find(
    (item) => item.key === focus.candidate?.key,
  );
  await sessions.candidate
    .getByRole("checkbox", { name: "Banca Futura" })
    .evaluate((input) => {
      if (input instanceof HTMLInputElement) input.checked = true;
    });
  await exercise(sessions, cases, report, visit, focus, { candidate: field });
  expect(report.actions.at(-1)).toMatchObject({
    outcome: "failed",
    issues: [
      "Os controles de instituições não representam o filtro aplicado aos cadernos.",
    ],
  });
});

test("a seleção de banca envia também a busca que acaba de ser digitada", async ({
  archive,
}, info) => {
  const {
    sessions,
    cases,
    report,
    visit: fresh,
  } = await setup(archive, info.outputDir);
  await sessions.candidate.getByRole("textbox", { name: "Tema" }).fill("mapa");
  const draft = await inventory(sessions, fresh.sides);
  const entries = await plan(draft.controls, fresh, cases, report);
  const submit = entries.find(
    ({ step }) =>
      step.operation === "click" &&
      step.archive?.side === "candidate" &&
      step.archive.slug === "futura",
  )?.step;
  if (!submit?.candidate)
    throw new Error(
      "A opção de instituição não foi descoberta após digitar uma busca.",
    );
  const target = draft.controls.candidate?.find(
    (item) => item.key === submit.candidate?.key,
  );
  await exercise(sessions, cases, report, fresh, submit, { candidate: target });
  expect(report.actions.at(-1)).toMatchObject({ outcome: "redesigned", issues: [] });
  for (const page of Object.values(sessions)) {
    const url = new URL(page.url());
    expect(url.searchParams.get("busca")).toBe("mapa");
    expect(url.searchParams.getAll("instituicoes")).toEqual(["futura"]);
  }
});
