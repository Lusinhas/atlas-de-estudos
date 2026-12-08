import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteIdentity } from "~/features/editor/brand";
import {
  defaultDraft,
  draftOf,
  patchOf,
  problemsOf,
  standard,
} from "~/features/editor/brand/model";
import { resources, subject, verbs } from "~/features/editor/history/terms";
import { staffGroups } from "~/features/editor/navigation";
import { loadEditor } from "~/features/editor/session";
import { editorRoute } from "~/features/editor/session/route";
import { defaultSite, parseSite } from "~/ui/brand";
import { squareSizes } from "~/ui/media";

const icon = { key: "beef", url: "/api/site/icon/beef.png", width: 256, height: 256 };
const custom = parseSite({ name: "Cursinho Popular", shortName: "Cursinho", icon });
const upload = { blob: new Blob(["png"]), url: "blob:icone", width: 512, height: 512 };

function panel(identity = custom) {
  return renderToStaticMarkup(createElement(SiteIdentity, { identity, token: "csrf" }));
}

test("a gravação envia só os campos alterados, sem espaços nas pontas", () => {
  const draft = draftOf(custom);

  expect(patchOf(custom, draft)).toEqual({});
  expect(patchOf(custom, { ...draft, name: "  Escola Aberta " })).toEqual({
    name: "Escola Aberta",
  });
  expect(patchOf(custom, { ...draft, icon: upload })).toEqual({ icon: upload });
  expect(patchOf(custom, defaultDraft)).toEqual({
    name: "Atlas de Estudos",
    shortName: "Atlas",
    icon: null,
  });
  expect(patchOf(defaultSite, { ...defaultDraft, icon: null })).toEqual({});
});

test("recusa nomes vazios ou acima dos limites antes de enviar", () => {
  expect(problemsOf(draftOf(custom))).toEqual({});
  expect(
    problemsOf({ ...defaultDraft, name: "  ", shortName: "x".repeat(21) }),
  ).toEqual({
    name: "Escreva o nome completo com 1 a 60 caracteres.",
    shortName: "Escreva o nome curto com 1 a 20 caracteres.",
  });
  expect(problemsOf({ ...defaultDraft, name: "📚".repeat(60) })).toEqual({});
});

test("reconhece o padrão para desligar Restaurar padrão", () => {
  expect(standard(defaultDraft)).toBe(true);
  expect(standard({ ...defaultDraft, name: " Atlas de Estudos " })).toBe(true);
  expect(standard(draftOf(custom))).toBe(false);
  expect(standard({ ...defaultDraft, icon: upload })).toBe(false);
});

test("reduz o ícone a um quadrado de até 512 px sem ampliar imagens pequenas", () => {
  expect(squareSizes(2000)).toEqual([512, 384, 256, 192]);
  expect(squareSizes(300)).toEqual([300, 256, 192]);
  expect(squareSizes(192)).toEqual([192]);
  expect(squareSizes(191)).toEqual([]);
});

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
