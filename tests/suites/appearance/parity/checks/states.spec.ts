import { expect, test } from "@playwright/test";
import { compareRegion } from "~/appearance/capture";
import { compareBoard } from "~/appearance/parity/run/board";
import { Access } from "~/appearance/parity/session/access";
import { reveal, type StateCase } from "~/appearance/parity/states";
import { surface } from "./surface";

const state: StateCase = {
  name: "sumario",
  path: "/estudos",
  steps: [{ method: "click", target: "button[popovertarget]" }],
  state: "nav:popover-open",
  regions: [{ name: "aberto", target: "nav:popover-open" }],
};

test("compara o popover aberto sem deslocar o resto da página", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  const markup = `<button popovertarget="contents">Sumário</button>
    <nav class="control" id="contents" popover>Aula</nav>`;
  const css =
    ".control{position:fixed;inset:65.25px auto auto 30.5px;margin:0}.control:not(:popover-open){display:none}";
  const [left, right] = await Promise.all([
    surface(page, "referencia", markup, css),
    surface(other, "candidata", markup, css),
  ]);
  await expect(left).toBeHidden();
  await expect(right).toBeHidden();
  await Promise.all([
    reveal(page, "reference", state),
    reveal(other, "candidate", state),
  ]);

  const prefix = info.outputPath("sumario");
  expect((await compareRegion(left, right, prefix)).issues).toEqual([]);
  expect(await right.evaluate((node) => node.style.transform)).toBe("");
  await expect(right).toBeVisible();

  await right.evaluate((node) => {
    node.textContent = "Exercícios";
  });
  expect((await compareRegion(left, right, prefix)).issues).toContain(
    "o texto visível da região mudou",
  );
  await right.evaluate((node) => (node as HTMLElement).hidePopover());
  await expect(right).toBeHidden();
});

test("uma banca selecionada preserva nome, destino e foco ao mudar de tamanho", async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  const before =
    '<nav><a class="control" aria-current="true" href="/provas">AFA</a></nav>';
  const destination = "/provas?instituicoes=afa";
  const after = `<fieldset aria-label="Filtrar por instituição">
    <label class="control"><input name="instituicoes" type="checkbox" checked>AFA</label>
    <a href="/provas">Todas</a></fieldset>`;
  const hitbox =
    ".control{position:relative;width:64px}" +
    ".control input{position:absolute;inset:0;margin:0;width:100%;height:100%;opacity:0}";
  const [left, right] = await Promise.all([
    surface(page, "referencia", before),
    surface(other, "candidata", after, hitbox),
  ]);
  expect((await compareBoard(left, other, "AFA", destination)).issues).toEqual([]);

  const check = other.getByRole("checkbox", { name: "AFA" });
  await check.evaluate((node) => node.setAttribute("tabindex", "-1"));
  expect((await compareBoard(left, other, "AFA", destination)).issues).toHaveLength(1);
  await check.evaluate((node) => node.removeAttribute("tabindex"));

  await right.evaluate((node) => {
    node.style.width = "30px";
  });
  expect((await compareBoard(left, other, "AFA", destination)).issues).toHaveLength(1);
  await right.evaluate((node) => node.remove());
  expect((await compareBoard(left, other, "AFA", destination)).issues).toHaveLength(1);
});

test("o roteiro só lê dados de navegação para os destinos permitidos", () => {
  const origin = "http://127.0.0.1:8080";
  const access = new Access(origin, ["/treinos/matematica?etapa=exemplo"]);
  const resource = (path: string) =>
    access.resource(new URL(path, origin), false, "fetch");

  expect(resource("/treinos/matematica.data?etapa=exemplo&_routes=learn-track")).toBe(
    "router",
  );
  expect(resource("/treinos/matematica.data?etapa=outra")).toBeUndefined();
  expect(resource("/admin.data")).toBeUndefined();
  expect(
    resource("/__manifest?paths=%2Ftreinos%2C%2Ftreinos%2Fmatematica&version=9fa66cea"),
  ).toBe("json");
  expect(resource("/__manifest?paths=%2Fadmin&version=9fa66cea")).toBeUndefined();
  expect(
    resource(
      "https://atlas.lucinhas.workers.dev/treinos/matematica.data?etapa=exemplo",
    ),
  ).toBeUndefined();
});
