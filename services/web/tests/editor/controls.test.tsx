import { expect, test } from "bun:test";

import { DeskMenu } from "../../src/pages/editor/navigation";
import { Footer, Header } from "../../src/shell";
import { AdminLink } from "../../src/ui/actions";
import { CatalogCard } from "../../src/ui/layout/card";
import { renderRoute } from "../render/route";

test("every editorial destination is a native link with tactile feedback", async () => {
  const component = () => <DeskMenu section="overview" />;
  const html = await renderRoute({ path: "/admin", Component: component }, "/admin");

  expect(html.match(/<a [^>]*data-relief=""/g)).toHaveLength(8);
  expect(html).toMatch(/<a [^>]*href="\/admin\/provas"[^>]*>[\s\S]*?Provas/);

  const section = () => <DeskMenu section="exams" />;
  const path = "/admin/provas";
  const tabs = await renderRoute({ path, Component: section }, path);

  expect(tabs.match(/<a [^>]*data-relief=""/g)).toHaveLength(9);
  expect(tabs.match(/aria-current="page"/g)).toHaveLength(1);
  expect(tabs).toMatch(/<a [^>]*aria-current="page"[^>]*href="\/admin\/provas"/);
});

test("public shortcuts link each editor to the record only for staff", async () => {
  const path = "/conteudo";
  const route = { path, id: "root", Component: PublicShortcuts };

  const staff = await renderRoute({ ...route, loader: () => ({ editor: true }) }, path);
  const publicPage = await renderRoute({ ...route, loader: () => ({}) }, path);

  expect(staff.match(/data-editor-shortcut=""/g)).toHaveLength(4);
  expect(staff.match(/Editar conteúdo/g)).toHaveLength(4);
  expect(publicPage).not.toContain("Editar conteúdo");

  for (const section of ["aulas", "questoes", "provas", "redacoes"]) {
    expect(staff).toContain(`href="/admin/${section}?id=a%26b"`);
  }
});

function PublicShortcuts() {
  const sections = ["lessons", "questions", "exams", "essays"] as const;

  return sections.map((section) => (
    <AdminLink key={section} section={section} id="a&b" />
  ));
}

test("utility links and edit actions use one press surface per action", async () => {
  const component = () => (
    <>
      <Header />
      <Footer />
      <CatalogCard
        to="/admin/provas?id=1"
        title="Conhecimentos gerais"
        metadata={["Fuvest", 2027]}
        action="Editar registro"
      />
    </>
  );
  const path = "/admin/provas";
  const html = await renderRoute({ path, Component: component }, path);

  expect(html.match(/<a [^>]*data-relief=""/g)).toHaveLength(12);
  expect(html.match(/<a [^>]*data-tab=""/g)).toHaveLength(9);
  const links = html.match(/<a data-tab=""[^>]*>[\s\S]*?<\/a>/g) ?? [];
  const tabs = links.filter((link) => link.includes('class="tabInk"'));
  const utilities = links.filter((link) => link.includes('class="railFace"'));
  expect(utilities).toHaveLength(3);
  expect(tabs).toHaveLength(6);

  for (const tab of tabs) {
    expect(tab).toContain('data-relief=""');
    expect(tab).toContain('<span class="tabInk" aria-hidden="true" inert');
    const labels = [...tab.matchAll(/class="tabLabel">([^<]+)</g)];
    expect(labels).toHaveLength(2);
    expect(labels[0]?.[1]).toBe(labels[1]?.[1]);
  }

  expect(html).toMatch(/<a [^>]*class="lessonRow"[^>]*href="\/admin\/provas\?id=1"/);
  expect(html).toMatch(/<span class="lessonRowAction" data-relief="">Editar registro/);
});
