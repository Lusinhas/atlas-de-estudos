import { expect, test } from "bun:test";
import worker from "~/application/server";
import { readerPath } from "~/features/notebook/worker/policy";
import { bindings } from "../worker/requests";

const visitor = {
  authenticated: false,
  pendingMfa: false,
  methods: [],
  registrationOpen: true,
  emailVerificationRequired: false,
  accessRequired: false,
};
const learner = { ...visitor, authenticated: true, id: "estudante", role: "student" };

function site(session: object = visitor) {
  const paths: string[] = [];
  const API = {
    async fetch(request: Request) {
      const path = new URL(request.url).pathname;
      paths.push(path);

      if (path === "/api/student/session") {
        return Response.json(session);
      }

      if (path === "/api/admin/me") {
        return Response.json({ csrfToken: "mock", admin: { username: "conferencia" } });
      }

      return Response.json({ items: [] });
    },
  };
  const get = (path: string, cookie?: string) =>
    worker.fetch(
      new Request(new URL(path, "https://atlas.test"), {
        headers: cookie ? { cookie } : {},
      }),
      { ...bindings, API },
    );

  return { paths, get };
}

test("sem o cookie editorial, o visitante não paga a consulta da equipe", async () => {
  const atlas = site();
  const response = await atlas.get("/", "atlas_theme=dark");
  const html = await response.text();

  expect(atlas.paths).not.toContain("/api/admin/me");
  expect(html).toContain("side-visitor");
  expect(html).not.toContain("Sair da área editorial");
  expect(response.headers.get("cache-control")).toBe("no-store");
});

test("fora da área editorial, a sessão da equipe mostra a conta e fica privada", async () => {
  const atlas = site();
  const response = await atlas.get("/", "atlas_admin_session=sessao");
  const html = await response.text();

  expect(atlas.paths.filter((path) => path === "/api/admin/me")).toHaveLength(1);
  expect(html).toContain('aria-label="Menu da conta de conferencia"');
  expect(html).toMatch(/href="\/admin\/conta"[^>]*>[\s\S]*?Conta editorial/);
  expect(html).toMatch(/href="\/admin"[^>]*>[\s\S]*?Área editorial/);
  expect(html).toMatch(/data-team-signout=""[^>]*>[\s\S]*?Sair da área editorial/);
  expect(html).not.toContain("side-visitor");
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(response.headers.get("vary")).toBe("Cookie");
});

test("a conta de estudante e o leitor sem rede dispensam a consulta da equipe", async () => {
  const student = site(learner);
  await student.get("/", "atlas_student_session=a; atlas_admin_session=b");
  expect(student.paths).not.toContain("/api/admin/me");

  const reader = site();
  const response = await reader.get(readerPath, "atlas_admin_session=sessao");
  expect(reader.paths).not.toContain("/api/admin/me");
  expect(await response.text()).not.toContain("conferencia");
});
