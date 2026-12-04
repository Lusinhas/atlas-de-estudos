import { expect, test } from "bun:test";
import { intercept } from "../render/requests";
import { renderRoute } from "../render/route";
import { identity, route, signed } from "./index";

const board = {
  id: "d1121b47-7fe1-4567-934e-af41688f0a9e",
  slug: "instituto-do-teste",
  shortName: "IT",
  name: "Instituto do Teste",
};

test("the authenticated desk lists the same institutions the API supplies", async () => {
  const paths: string[] = [];
  const fetcher = intercept(async (input) => {
    const url = new URL(String(input), "https://atlas.test");
    paths.push(url.pathname);

    return Response.json(url.pathname.endsWith("/me") ? identity : { items: [board] });
  });

  try {
    const html = await renderRoute(route, "/admin/instituicoes", signed);

    expect(paths.sort()).toEqual(["/api/admin/institutions", "/api/admin/me"]);
    expect(html).toContain("Instituto do Teste");
    expect(html).toContain("Cadastrar instituição");

    paths.length = 0;
    const guest = await renderRoute(route, "/admin/instituicoes");
    expect(guest).toContain("Acesso da equipe");
    expect(guest).not.toContain("Instituto do Teste");
    expect(paths).toHaveLength(0);
  } finally {
    fetcher.mockRestore();
  }
});

test("question and essay creation expose the proper institutional relationships", async () => {
  const fetcher = intercept(async () => Response.json(identity));

  try {
    const essay = await renderRoute(route, "/admin/redacoes?id=novo", signed);
    const question = await renderRoute(route, "/admin/questoes?id=novo", signed);

    expect(essay).toContain('<select name="institutionId"');
    expect(question).toContain('<select name="examId"');
    expect(question).not.toContain('<select name="institutionId"');
    expect(question).toContain("Cadastrar instituição");
  } finally {
    fetcher.mockRestore();
  }
});

test("institution rows omit a repeated formal name and preserve distinct long names", async () => {
  const fetcher = intercept(async (input) => {
    const url = new URL(String(input), "https://atlas.test");
    const item = {
      ...board,
      id: "outra",
      shortName: "Escola Naval",
      name: "  ESCOLA   NAVAL ",
    };

    return Response.json(
      url.pathname.endsWith("/me") ? identity : { items: [board, item] },
    );
  });

  try {
    const html = await renderRoute(route, "/admin/instituicoes", signed);
    const list = html
      .split('class="deskLedger institutionLedger"')[1]
      ?.split("</ul>")[0];

    expect(list).toContain("<strong>Escola Naval</strong></li>");
    expect(list).toContain("<strong>IT</strong><span>Instituto do Teste</span>");
  } finally {
    fetcher.mockRestore();
  }
});

test("audit rows use translated actions, precise time and no sensitive metadata", async () => {
  const fetcher = intercept(async (input) => {
    const url = new URL(String(input), "https://atlas.test");

    return Response.json(
      url.pathname.endsWith("/me")
        ? identity
        : {
            page: 1,
            total: 1,
            pageSize: 20,
            items: [
              {
                id: "1",
                action: "import",
                actionLabel: "Importação",
                resourceType: "package",
                resourceLabel: "Pacote de acervo",
                createdAt: "2026-12-02 03:00:00",
                metadata: { token: "private-test-value" },
              },
            ],
          },
    );
  });

  try {
    const html = await renderRoute(route, "/admin/auditoria", signed);
    const list = html.split('class="deskLedger auditLedger"')[1]?.split("</ul>")[0];

    expect(list).toContain("<strong>Importação</strong><span>Pacote de acervo</span>");
    expect(list).toContain('<time dateTime="2026-12-02T03:00:00.000Z">');
    expect(list).not.toContain("private-test-value");
  } finally {
    fetcher.mockRestore();
  }
});
