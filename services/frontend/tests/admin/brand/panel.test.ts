import { expect, test } from "bun:test";
import { resources, subject, verbs } from "~/features/admin/history/terms";
import { staffGroups } from "~/features/editor/navigation";
import { loadEditor } from "~/features/editor/session";
import { editorRoute } from "~/features/editor/session/route";
import { defaultSite } from "~/ui/brand";
import { custom, icon, panel } from "./fixture";

test("a identidade fica no grupo Acesso, ao lado das seções, só para administradores", () => {
  const links = (role?: string) =>
    staffGroups({ role }).flatMap((group) => group.links.map((link) => link.href));
  const admin = links("admin");

  expect(admin.indexOf("/admin/identidade")).toBe(admin.indexOf("/admin/secoes") + 1);
  expect(links("editor")).not.toContain("/admin/identidade");
  expect(editorRoute(new URL("https://atlas.test/admin/identidade"))).toEqual({
    section: "identidade",
    id: "",
    mode: "",
  });
  expect(() => editorRoute(new URL("https://atlas.test/admin/identidade/x"))).toThrow();
});

test("o histórico nomeia as mudanças da identidade e o campo alterado", () => {
  expect(resources.site_identity).toBe("Identidade do site");
  expect(verbs.update).toBe("Atualização");
  expect(verbs.restore).toBe("Restauração");
  expect(subject("site_identity", "name")).toBe("Nome completo");
  expect(subject("site_identity", "shortName")).toBe("Nome curto");
  expect(subject("site_identity", "icon")).toBe("Ícone");
  expect(subject("site_sections", "questions")).toBe("Questões");
  expect(subject("site_identity", "constructor")).toBe("constructor");
  expect(subject("constructor", "name")).toBe("name");
});

test("o carregador lê a identidade pela rota administrativa e respeita a recusa", async () => {
  const api = (status: number) => async (path: string) =>
    path === "/api/admin/me"
      ? Response.json({ csrfToken: "csrf", admin: { username: "ana", role: "admin" } })
      : path === "/api/admin/site" && status === 200
        ? Response.json(custom)
        : new Response(null, { status });
  const url = new URL("https://atlas.test/admin/identidade");

  expect((await loadEditor(url, api(200))).identity).toEqual(custom);
  await expect(loadEditor(url, api(403))).rejects.toMatchObject({ status: 403 });
});

test("o painel reúne os nomes, o ícone, a prévia e as ações no rodapé da caixa", () => {
  const html = panel();

  expect(html).toContain('aria-labelledby="identidade-titulo"');
  expect(html).toMatch(
    /<input id="identidade-name-campo" type="text" maxLength="60"[^>]* value="Cursinho Popular"/,
  );
  expect(html).toMatch(
    /<input id="identidade-shortName-campo" type="text" maxLength="20"[^>]* value="Cursinho"/,
  );
  expect(html).toContain('accept="image/png,image/jpeg,image/webp"');
  expect(html).toContain(
    'aria-labelledby="identidade-icone-titulo identidade-icone-escolher"',
  );
  expect(html).toContain('id="identidade-icone-escolher" for="identidade-icone-campo"');
  expect(html).toContain("Ícone personalizado de 256 × 256 px.");
  expect(html).toContain("Usar o ícone padrão");
  expect(html).toContain("<figcaption>Barra superior</figcaption>");
  expect(html).toContain("<figcaption>Aba do navegador</figcaption>");
  expect(html).toContain("<figcaption>Tela inicial do celular</figcaption>");
  expect(html).toContain("Biblioteca de aulas · Cursinho Popular");
  expect(html).toContain(`src="${icon.url}"`);
  expect(html).toContain("Identidade personalizada em uso");
  expect(html).toMatch(
    /<button id="identidade-salvar" type="submit" class="button primary" aria-disabled="true"/,
  );
  expect(html).not.toContain("Desfazer alterações");
});

test("com a identidade padrão, Restaurar padrão fica indisponível", () => {
  const html = panel(defaultSite);

  expect(html).toContain("Nome e ícone padrão em uso");
  expect(html).toMatch(/aria-disabled="true">Restaurar padrão<\/button>/);
  expect(html).not.toContain("Usar o ícone padrão");
  expect(html).toContain('src="/favicon.svg"');
});
