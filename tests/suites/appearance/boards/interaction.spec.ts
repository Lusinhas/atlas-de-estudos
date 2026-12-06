import { expect, type Page, test } from "@playwright/test";
import type {
  ExplorationOptions,
  ExplorationReport,
  Side,
  Visit,
} from "~/appearance/parity/exploration/contract";
import { exercise, plan } from "~/appearance/parity/exploration/queue";
import { inventory, replay } from "~/appearance/parity/exploration/state";

const origin = {
  reference: "http://127.0.0.1:18463",
  candidate: "http://127.0.0.1:18464",
};
const options = [
  ["nova", "Banca Nova"],
  ["futura", "Banca Futura"],
];

async function host(page: Page, side: Side) {
  await page.route(`${origin[side]}/provas**`, async (route) => {
    const url = new URL(route.request().url());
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
    const group = candidate
      ? `<form><fieldset><legend>Filtrar por instituição</legend><a href="${clear.pathname + clear.search}" ${selected.length ? "" : 'aria-current="true"'}>Todas</a>${rows}<button type="button">Outra ação interna</button></fieldset></form>`
      : `<section aria-labelledby="exam-boards"><h2 id="exam-boards">Escolha uma instituição</h2>${rows}</section>`;
    await route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: `<main><header><h1>Arquivo</h1>${candidate ? '<a href="/simulados">Explorar simulados</a>' : ""}</header>${group}<p id="results">${selected.join(",") || "Todas"}</p><button>Pesquisar</button></main><script>document.addEventListener("change",()=>{const f=document.querySelector("form");location.search=new URLSearchParams(new FormData(f)).toString()});</script>`,
    });
  });
}

test("exercita as instituições de cada versão e verifica o resultado e os controles vizinhos", async ({
  page,
  context,
}, info) => {
  const sessions = { reference: page, candidate: await context.newPage() };
  const cases: ExplorationOptions<null> = {
    referenceOrigin: origin.reference,
    candidateOrigin: origin.candidate,
    paths: ["/provas"],
    mode: "disposable",
    limits: { states: 20, actions: 20, milliseconds: 30000 },
    output: info.outputDir,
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
  let visit: Visit = {
    path: "/provas",
    sides: ["reference", "candidate"],
    steps: [],
    done: [],
  };
  await Promise.all(visit.sides.map((side) => host(sessions[side], side)));
  await Promise.all(
    visit.sides.map((side) => sessions[side].goto(`${origin[side]}/provas`)),
  );
  const operations = [
    ["candidate", "hover", "nova"],
    ["candidate", "click", "nova"],
    ["candidate", "click", "futura"],
    ["candidate", "click", ""],
    ["reference", "click", "nova"],
  ] as const;
  for (const [side, op, slug] of operations) {
    if (op === "hover" && info.project.name === "celular") continue;
    const state = await inventory(sessions, visit.sides);
    visit = { ...visit, state: state.id, observation: state.observation };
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
    if (!step?.[side]) throw new Error("A operação aprovada não foi descoberta.");
    const target = state.controls[side]?.find((item) => item.key === step[side]?.key);
    if (op === "hover")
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
    await exercise(sessions, cases, report, visit, step, { [side]: target });
    const action = report.actions.at(-1);
    expect(action?.outcome).toBe("redesigned");
    expect(action?.issues).toEqual(
      op === "hover" ? ["O resultado fora do seletor mudou."] : [],
    );
    expect(action?.routes?.reference).toEqual(action?.routes?.candidate);
    if (op === "hover") {
      await sessions.candidate.reload();
    } else if (action) {
      visit = {
        ...visit,
        state: action.next,
        steps: [...visit.steps, action.step],
        observation: undefined,
      };
    }
  }

  const restored = await replay(sessions, cases, visit);
  expect(restored.id).toBe(visit.state);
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
